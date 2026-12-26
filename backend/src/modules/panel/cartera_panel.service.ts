import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { aTexto } from '../persona/utils/fecha.js';
import { CARGAS_VIGENTES, MorososService } from '../recordatorios/morosos.service.js';
import { enBogota } from '../recordatorios/utils/tiempo.js';

const MESES = 12;
const TRAMOS = [
  { nombre: '1–30', hasta: 30 },
  { nombre: '31–60', hasta: 60 },
  { nombre: '61–90', hasta: 90 },
  { nombre: 'Más de 90', hasta: Infinity },
];

type Mora = { unidad: number; valor: number; dias: number };

/** La cartera del panel: la vigente y la de los últimos meses, con pocas consultas. */
@Injectable()
export class CarteraPanelService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly morosos: MorososService,
  ) {}

  async resumen(copropiedadIds: number[], unidades: number) {
    const [vigentes, mensuales] = await Promise.all([
      this.morosos.cargasVigentes(copropiedadIds),
      this.cargasPorMes(copropiedadIds),
    ]);
    const actuales = [...vigentes.values()];
    const moras = await this.moras([...actuales, ...mensuales].map((carga) => carga.id));
    const deLasCargas = (cargas: { id: number }[]) =>
      cargas.flatMap((carga) => moras.get(carga.id) ?? []);
    const enMora = deLasCargas(actuales);
    const cortes = actuales.map((carga) => carga.fecha_corte).sort((a, b) => +a - +b);

    return {
      saldo_mora: this.sumar(enMora),
      unidades_en_mora: enMora.length,
      porcentaje_en_mora: unidades > 0 ? Math.round((enMora.length * 100) / unidades) : null,
      // El corte más antiguo: es el que manda para saber si el dato sirve
      fecha_corte: cortes[0] ? aTexto(cortes[0]) : null,
      desactualizadas: cortes.filter((corte) => this.morosos.desactualizada(corte)).length,
      sin_cartera: copropiedadIds.length - actuales.length,
      tramos: TRAMOS.map(({ nombre, hasta }, i) => {
        const desde = TRAMOS[i - 1]?.hasta ?? 0;
        const delTramo = enMora.filter((m) => m.dias > desde && m.dias <= hasta);
        return { nombre, valor: this.sumar(delTramo), unidades: delTramo.length };
      }),
      // Solo los meses con carga; `copropiedades` dice cuántas entran en la suma
      evolucion: [...new Set(mensuales.map((carga) => carga.mes))].sort().map((mes) => {
        const delMes = mensuales.filter((carga) => carga.mes === mes);
        return { mes, valor: this.sumar(deLasCargas(delMes)), copropiedades: delMes.length };
      }),
    };
  }

  // La carga más reciente de cada copropiedad en cada uno de los últimos meses
  private async cargasPorMes(copropiedadIds: number[]) {
    const [anio, mes] = enBogota().fecha.split('-').map(Number);
    const cargas = await this.prisma.carga_cartera.findMany({
      where: {
        copropiedad_id: { in: copropiedadIds },
        estado: { in: CARGAS_VIGENTES },
        fecha_corte: { gte: new Date(Date.UTC(anio, mes - MESES, 1)) },
      },
      orderBy: [{ fecha_corte: 'desc' }, { creado_en: 'desc' }],
      select: { id: true, copropiedad_id: true, fecha_corte: true },
    });
    const ultimas = new Map<string, { id: number; mes: string }>();
    for (const carga of cargas) {
      const delMes = aTexto(carga.fecha_corte).slice(0, 7);
      const clave = `${carga.copropiedad_id}:${delMes}`;
      if (!ultimas.has(clave)) {
        ultimas.set(clave, { id: carga.id, mes: delMes });
      }
    }
    return [...ultimas.values()];
  }

  // Deuda y mora máxima de cada unidad en cada carga, solo las que están en mora
  private async moras(cargaIds: number[]) {
    const filas = await this.prisma.saldo_cartera.groupBy({
      by: ['carga_cartera_id', 'unidad_id'],
      where: { carga_cartera_id: { in: cargaIds } },
      _sum: { valor: true },
      _max: { dias_mora: true },
      having: { valor: { _sum: { gt: 0 } }, dias_mora: { _max: { gte: 1 } } },
    });
    const moras = new Map<number, Mora[]>();
    for (const fila of filas) {
      const lista = moras.get(fila.carga_cartera_id) ?? [];
      lista.push({
        unidad: fila.unidad_id,
        valor: fila._sum.valor!.toNumber(),
        dias: fila._max.dias_mora!,
      });
      moras.set(fila.carga_cartera_id, lista);
    }
    return moras;
  }

  private sumar(moras: Mora[]) {
    // En centavos para no arrastrar decimales de coma flotante
    return moras.reduce((total, m) => total + Math.round(m.valor * 100), 0) / 100;
  }
}
