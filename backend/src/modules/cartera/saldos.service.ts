import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { AccesoService } from '../persona/acceso.service.js';
import { aTexto } from '../persona/utils/fecha.js';
import { MorososService } from '../recordatorios/morosos.service.js';

/** Saldos vigentes: los de la última carga confirmada de cada copropiedad. */
@Injectable()
export class SaldosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly morosos: MorososService,
    private readonly acceso: AccesoService,
  ) {}

  async estado(copropiedad_id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id: copropiedad_id },
      select: { id: true },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }

    const vigente = (await this.morosos.cargasVigentes([copropiedad_id])).get(copropiedad_id);
    const [unidades, sumas] = await Promise.all([
      this.prisma.unidad.findMany({
        where: { copropiedad_id },
        select: {
          id: true,
          codigo: true,
          unidad_persona: {
            where: { es_principal: true, fecha_fin: null },
            select: {
              persona: { select: { nombres: true, apellidos: true, numero_documento: true } },
            },
            take: 1,
          },
        },
        orderBy: { codigo: 'asc' },
      }),
      vigente
        ? this.prisma.saldo_cartera.groupBy({
            by: ['unidad_id'],
            where: { carga_cartera_id: vigente.id },
            _sum: { valor: true },
            _max: { dias_mora: true },
          })
        : [],
    ]);
    const saldos = new Map(sumas.map((s) => [s.unidad_id, s]));

    return {
      ...this.corte(vigente),
      // Una unidad que no vino en el archivo no tiene deuda
      unidades: unidades.map(({ id, codigo, unidad_persona }) => {
        const persona = unidad_persona[0]?.persona;
        return {
          unidad_id: id,
          codigo,
          contacto: persona
            ? {
                nombre: `${persona.nombres} ${persona.apellidos}`,
                documento: persona.numero_documento,
              }
            : null,
          total: saldos.get(id)?._sum.valor?.toNumber() ?? 0,
          dias_mora: saldos.get(id)?._max.dias_mora ?? 0,
        };
      }),
    };
  }

  async detalle(copropiedad_id: number, unidad_id: number) {
    const unidad = await this.prisma.unidad.findUnique({
      where: { id: unidad_id, copropiedad_id },
      select: { id: true },
    });
    if (!unidad) {
      throw new NotFoundException('Unidad no encontrada');
    }

    const vigente = (await this.morosos.cargasVigentes([copropiedad_id])).get(copropiedad_id);
    const conceptos = vigente ? await this.conceptos([vigente.id], [unidad_id]) : [];
    return {
      ...this.corte(vigente),
      conceptos: conceptos.map(({ concepto, valor, dias_mora }) => ({ concepto, valor, dias_mora })),
    };
  }

  /** Solo las unidades con las que el residente tiene hoy un vínculo. */
  async mias(usuario_id: number) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const copropiedadIds = [...new Set(unidades.map((u) => u.copropiedad_id))];
    const [vigentes, copropiedades] = await Promise.all([
      this.morosos.cargasVigentes(copropiedadIds),
      this.prisma.copropiedad.findMany({
        where: { id: { in: copropiedadIds } },
        select: { id: true, nombre: true },
      }),
    ]);
    const conceptos = await this.conceptos(
      [...vigentes.values()].map((carga) => carga.id),
      unidades.map((u) => u.id),
    );
    const nombres = new Map(copropiedades.map((c) => [c.id, c.nombre]));

    return unidades.map((unidad) => {
      const propios = conceptos.filter((c) => c.unidad_id === unidad.id);
      const centavos = propios.reduce((suma, c) => suma + Math.round(c.valor * 100), 0);
      return {
        unidad_id: unidad.id,
        codigo: unidad.codigo,
        copropiedad: nombres.get(unidad.copropiedad_id)!,
        ...this.corte(vigentes.get(unidad.copropiedad_id)),
        total: centavos / 100,
        dias_mora: Math.max(0, ...propios.map((c) => c.dias_mora)),
        conceptos: propios.map(({ concepto, valor, dias_mora }) => ({ concepto, valor, dias_mora })),
      };
    });
  }

  private corte(carga: { fecha_corte: Date } | undefined) {
    return {
      fecha_corte: carga ? aTexto(carga.fecha_corte) : null,
      desactualizada: carga ? this.morosos.desactualizada(carga.fecha_corte) : false,
    };
  }

  private async conceptos(cargaIds: number[], unidadIds: number[]) {
    const filas = await this.prisma.saldo_cartera.findMany({
      where: { carga_cartera_id: { in: cargaIds }, unidad_id: { in: unidadIds } },
      select: {
        unidad_id: true,
        valor: true,
        dias_mora: true,
        concepto_cobro: { select: { nombre: true } },
      },
      orderBy: { concepto_cobro: { nombre: 'asc' } },
    });
    return filas.map((fila) => ({
      unidad_id: fila.unidad_id,
      concepto: fila.concepto_cobro.nombre,
      valor: fila.valor.toNumber(),
      dias_mora: fila.dias_mora,
    }));
  }
}
