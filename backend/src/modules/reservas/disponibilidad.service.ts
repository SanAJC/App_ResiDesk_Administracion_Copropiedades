import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoReserva, Rol } from '../../generated/prisma/enums.js';
import { horaATexto } from '../recordatorios/utils/tiempo.js';
import { AccesoService } from '../persona/acceso.service.js';
import { textoAMinutos } from './utils/horario.js';
import { ZonaService } from './zona.service.js';

const MAX_DIAS = 31;
const VIVAS = [EstadoReserva.PENDIENTE, EstadoReserva.APROBADA];

const dosDigitos = (n: number) => String(n).padStart(2, '0');
const hhmm = (minutos: number) => `${dosDigitos(Math.floor(minutos / 60))}:${dosDigitos(minutos % 60)}`;

@Injectable()
export class DisponibilidadService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
    private readonly zonas: ZonaService,
  ) {}

  /** Las zonas que el residente puede reservar. */
  async zonasDeResidente(usuario_id: number) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    return this.zonas.findActivas([...new Set(unidades.map((unidad) => unidad.copropiedad_id))]);
  }

  /** A nombre de qué unidades puede reservar. */
  async unidadesDeResidente(usuario_id: number) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    const copropiedades = await this.prisma.copropiedad.findMany({
      where: { id: { in: unidades.map((unidad) => unidad.copropiedad_id) } },
      select: { id: true, nombre: true },
    });
    const nombres = new Map(copropiedades.map((c) => [c.id, c.nombre]));
    return unidades.map((unidad) => ({ ...unidad, copropiedad: nombres.get(unidad.copropiedad_id)! }));
  }

  /** Los turnos de cada día del rango, con su estado. Fechas en hora de Bogotá. */
  async consultar(usuario_id: number, rol: Rol, zona_comun_id: number, desde: string, hasta: string) {
    const dias = this.dias(desde, hasta);

    const zona = await this.prisma.zona_comun.findUnique({
      where: { id: zona_comun_id },
      include: { horario_zona: true },
    });
    if (!zona || (rol === Rol.RESIDENTE && !(await this.puedeVer(usuario_id, zona)))) {
      throw new NotFoundException('Zona no encontrada');
    }

    const inicioRango = new Date(`${desde}T00:00:00-05:00`);
    const finRango = new Date(`${dias[dias.length - 1].fecha}T23:59:59.999-05:00`);
    const traslapa = { inicio: { lt: finRango }, fin: { gt: inicioRango } };
    const [bloqueos, reservas] = await Promise.all([
      this.prisma.bloqueo_zona.findMany({
        where: { zona_comun_id, ...traslapa },
        select: { inicio: true, fin: true },
      }),
      this.prisma.reserva.findMany({
        where: { zona_comun_id, estado: { in: VIVAS }, ...traslapa },
        select: { inicio: true, fin: true },
      }),
    ]);

    const minimo = Date.now() + zona.anticipacion_min_horas * 3_600_000;
    const choca = (lista: { inicio: Date; fin: Date }[], inicio: Date, fin: Date) =>
      lista.some((item) => item.inicio < fin && item.fin > inicio);

    return {
      zona: { id: zona.id, nombre: zona.nombre, activa: zona.activa },
      dias: dias.map(({ fecha, dia_semana }) => ({
        fecha,
        dia_semana,
        turnos: zona.horario_zona
          .filter((horario) => horario.dia_semana === dia_semana)
          .sort((a, b) => a.hora_inicio.getTime() - b.hora_inicio.getTime())
          .flatMap((horario) => {
            const turnos: { inicio: string; hora_inicio: string; hora_fin: string; estado: string }[] = [];
            const fin = textoAMinutos(horaATexto(horario.hora_fin));
            for (let m = textoAMinutos(horaATexto(horario.hora_inicio)); m < fin; m += horario.duracion_turno_min) {
              const inicio = new Date(`${fecha}T${hhmm(m)}:00-05:00`);
              const termina = new Date(inicio.getTime() + horario.duracion_turno_min * 60_000);
              let estado = 'DISPONIBLE';
              if (choca(bloqueos, inicio, termina)) {
                estado = 'BLOQUEADO';
              } else if (choca(reservas, inicio, termina)) {
                estado = 'OCUPADO';
              } else if (inicio.getTime() < minimo) {
                estado = 'NO_DISPONIBLE';
              }
              turnos.push({
                inicio: `${fecha}T${hhmm(m)}:00-05:00`,
                hora_inicio: hhmm(m),
                hora_fin: hhmm(m + horario.duracion_turno_min),
                estado,
              });
            }
            return turnos;
          }),
      })),
    };
  }

  // Un residente solo ve zonas activas de las copropiedades donde tiene unidad
  private async puedeVer(usuario_id: number, zona: { activa: boolean; copropiedad_id: number }) {
    if (!zona.activa) {
      return false;
    }
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    return unidades.some((unidad) => unidad.copropiedad_id === zona.copropiedad_id);
  }

  private dias(desde: string, hasta: string) {
    const inicio = new Date(`${desde}T00:00:00Z`);
    const fin = new Date(`${hasta}T00:00:00Z`);
    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
      throw new BadRequestException('Fecha no válida');
    }
    if (fin < inicio) {
      throw new BadRequestException('hasta no puede ser anterior a desde');
    }
    const cantidad = Math.round((fin.getTime() - inicio.getTime()) / 86_400_000) + 1;
    if (cantidad > MAX_DIAS) {
      throw new BadRequestException(`El rango no puede pasar de ${MAX_DIAS} días`);
    }

    return Array.from({ length: cantidad }, (_, i) => {
      const dia = new Date(inicio.getTime() + i * 86_400_000);
      // 1 = lunes ... 7 = domingo
      return { fecha: dia.toISOString().slice(0, 10), dia_semana: dia.getUTCDay() || 7 };
    });
  }
}
