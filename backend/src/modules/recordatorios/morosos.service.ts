import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { aTexto, hoy } from '../persona/utils/fecha.js';

// Con una cartera más vieja se podría cobrar a quien ya pagó
export const CARTERA_MAX_DIAS = 35;

export const CARGAS_VIGENTES = ['completada', 'con_errores'];

export type Filtros = {
  dias_mora_desde: number;
  dias_mora_hasta?: number | null;
  prefijo?: string;
  unidad_ids?: number[];
};

type Mora = { desde: number; hasta?: number | null };

export type Destinatario = { persona_id: number; correo_destino: string };

// Una unidad en mora con su propietario principal (nombre y correo en null si no los tiene)
export type DetalleMoroso = {
  unidad_id: number;
  codigo: string;
  persona_id: number | null;
  nombre: string | null;
  correo: string | null;
  total: number;
  dias_mora: number;
};

export type Busqueda =
  | { error: 'sin_cartera' | 'sin_morosos' | 'desactualizada'; destinatarios?: undefined }
  | {
      error?: undefined;
      destinatarios: Destinatario[];
      sin_correo: string[];
      sin_propietario: string[];
      fecha_corte: string;
      detalle: DetalleMoroso[];
    };

/** Quién debe y a quién escribirle, calculado con la última carga de cada copropiedad. */
@Injectable()
export class MorososService {
  constructor(private readonly prisma: PrismaService) {}

  desactualizada(fecha_corte: Date) {
    const dias = (Date.parse(hoy()) - fecha_corte.getTime()) / 86_400_000;
    return dias > CARTERA_MAX_DIAS;
  }

  // Una sola consulta para varias copropiedades: la carga más reciente de cada una
  async cargasVigentes(copropiedadIds: number[]) {
    const cargas = await this.prisma.carga_cartera.findMany({
      where: { copropiedad_id: { in: copropiedadIds }, estado: { in: CARGAS_VIGENTES } },
      orderBy: [{ copropiedad_id: 'asc' }, { fecha_corte: 'desc' }, { creado_en: 'desc' }],
      distinct: ['copropiedad_id'],
      select: { id: true, copropiedad_id: true, fecha_corte: true },
    });
    return new Map(cargas.map((carga) => [carga.copropiedad_id, carga]));
  }

  // Total adeudado y mora máxima por unidad, solo las que deben algo
  private async saldos(cargaIds: number[], mora?: Mora, unidad_id?: number) {
    const filas = await this.prisma.saldo_cartera.groupBy({
      by: ['unidad_id'],
      where: { carga_cartera_id: { in: cargaIds }, ...(unidad_id && { unidad_id }) },
      _sum: { valor: true },
      _max: { dias_mora: true },
      having: {
        valor: { _sum: { gt: 0 } },
        ...(mora && {
          dias_mora: {
            _max: { gte: mora.desde, ...(mora.hasta != null && { lte: mora.hasta }) },
          },
        }),
      },
    });
    return new Map(
      filas.map((fila) => [
        fila.unidad_id,
        { total: fila._sum.valor!.toNumber(), mora: fila._max.dias_mora ?? 0 },
      ]),
    );
  }

  /** Si la unidad debe algo con mora según la cartera vigente; sin cartera útil, no hay datos y es false. */
  async unidadEnMora(copropiedad_id: number, unidad_id: number) {
    const vigente = (await this.cargasVigentes([copropiedad_id])).get(copropiedad_id);
    if (!vigente || this.desactualizada(vigente.fecha_corte)) {
      return false;
    }
    const saldos = await this.saldos([vigente.id], { desde: 1 }, unidad_id);
    return saldos.has(unidad_id);
  }

  /** Morosos de una copropiedad que cumplen el filtro, con su propietario principal. */
  async buscar(copropiedad_id: number, filtros: Filtros): Promise<Busqueda> {
    const vigente = (await this.cargasVigentes([copropiedad_id])).get(copropiedad_id);
    if (!vigente) {
      return { error: 'sin_cartera' };
    }
    if (this.desactualizada(vigente.fecha_corte)) {
      return { error: 'desactualizada' };
    }

    const saldos = await this.saldos([vigente.id], {
      desde: filtros.dias_mora_desde,
      hasta: filtros.dias_mora_hasta,
    });
    const elegidas = filtros.unidad_ids && new Set(filtros.unidad_ids);
    const ids = [...saldos.keys()].filter((id) => !elegidas || elegidas.has(id));

    const unidades = await this.prisma.unidad.findMany({
      where: {
        copropiedad_id,
        id: { in: ids },
        ...(filtros.prefijo && { codigo: { startsWith: filtros.prefijo } }),
      },
      select: {
        id: true,
        codigo: true,
        unidad_persona: {
          where: { es_principal: true, fecha_fin: null },
          select: { persona: { select: { id: true, nombres: true, apellidos: true, correo: true } } },
        },
      },
      orderBy: { codigo: 'asc' },
    });
    if (unidades.length === 0) {
      return { error: 'sin_morosos' };
    }

    const destinatarios = new Map<number, Destinatario>();
    const sin_correo: string[] = [];
    const sin_propietario: string[] = [];
    for (const unidad of unidades) {
      const persona = unidad.unidad_persona[0]?.persona;
      if (!persona) {
        sin_propietario.push(unidad.codigo);
      } else if (!persona.correo) {
        sin_correo.push(unidad.codigo);
      } else {
        destinatarios.set(persona.id, { persona_id: persona.id, correo_destino: persona.correo });
      }
    }

    const detalle = unidades.map((unidad) => {
      const persona = unidad.unidad_persona[0]?.persona;
      const saldo = saldos.get(unidad.id)!;
      return {
        unidad_id: unidad.id,
        codigo: unidad.codigo,
        persona_id: persona?.id ?? null,
        nombre: persona ? `${persona.nombres} ${persona.apellidos}`.trim() : null,
        correo: persona?.correo ?? null,
        total: saldo.total,
        dias_mora: saldo.mora,
      };
    });

    return {
      destinatarios: [...destinatarios.values()],
      sin_correo,
      sin_propietario,
      fecha_corte: aTexto(vigente.fecha_corte),
      detalle,
    };
  }

  /**
   * Lo que debe cada persona hoy (sumando sus unidades), por copropiedad.
   * La clave es `copropiedadId:personaId`; las copropiedades con cartera vieja se avisan aparte.
   */
  async porPersona(copropiedadIds: number[], personaIds: number[]) {
    const vigentes = await this.cargasVigentes(copropiedadIds);
    const desactualizadas = new Set<number>();
    const cargaIds: number[] = [];
    for (const [copropiedad_id, carga] of vigentes) {
      if (this.desactualizada(carga.fecha_corte)) {
        desactualizadas.add(copropiedad_id);
      } else {
        cargaIds.push(carga.id);
      }
    }

    const deuda = new Map<string,{ unidades: string[]; total: number; fecha_corte: Date }>();
    if (cargaIds.length === 0) {
      return { deuda, desactualizadas };
    }

    const saldos = await this.saldos(cargaIds);
    const vinculos = await this.prisma.unidad_persona.findMany({
      where: { persona_id: { in: personaIds }, es_principal: true, fecha_fin: null },
      select: {
        persona_id: true,
        unidad: { select: { id: true, codigo: true, copropiedad_id: true } },
      },
    });

    for (const { persona_id, unidad } of vinculos) {
      const saldo = saldos.get(unidad.id);
      const carga = vigentes.get(unidad.copropiedad_id);
      if (!saldo || !carga || desactualizadas.has(unidad.copropiedad_id)) {
        continue;
      }
      const clave = `${unidad.copropiedad_id}:${persona_id}`;
      const actual = deuda.get(clave) ?? { unidades: [], total: 0, fecha_corte: carga.fecha_corte };
      actual.unidades.push(unidad.codigo);
      actual.total += saldo.total;
      deuda.set(clave, actual);
    }
    for (const actual of deuda.values()) {
      actual.unidades.sort();
    }

    return { deuda, desactualizadas };
  }
}
