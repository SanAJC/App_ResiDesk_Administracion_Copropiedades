import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { EstadoReserva, Rol } from '../../generated/prisma/enums.js';
import { MorososService } from '../recordatorios/morosos.service.js';
import { enBogota, horaATexto } from '../recordatorios/utils/tiempo.js';
import { AccesoService } from '../persona/acceso.service.js';
import { CreateReservaDto, FiltroReservasDto } from './dto/reserva.js';
import { estadoVisible, filtroEstado } from './utils/estado.js';
import { aFechaBogota } from './utils/fecha.js';
import { textoAMinutos } from './utils/horario.js';

const POR_PAGINA = 20;
const VIVAS = [EstadoReserva.PENDIENTE, EstadoReserva.APROBADA];

const LISTA = {
  id: true,
  estado: true,
  inicio: true,
  fin: true,
  valor_reserva: true,
  valor_deposito: true,
  observacion: true,
  creado_en: true,
  resuelto_en: true,
  zona_comun: { select: { id: true, nombre: true } },
  unidad: { select: { id: true, codigo: true } },
  persona: { select: { nombres: true, apellidos: true } },
} satisfies Prisma.reservaSelect;

type Fila = Prisma.reservaGetPayload<{ select: typeof LISTA }>;

@Injectable()
export class ReservaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
    private readonly morosos: MorososService,
  ) {}

  /** Un residente reserva un turno completo de una zona, a nombre de una de sus unidades. */
  async crear(usuario_id: number, data: CreateReservaDto) {
    const { persona_id, unidades } = await this.acceso.unidadesDe(usuario_id);
    const unidad = unidades.find((item) => item.id === data.unidad_id);
    if (!unidad) {
      throw new ForbiddenException('La unidad no es tuya');
    }

    const zona = await this.prisma.zona_comun.findUnique({
      where: { id: data.zona_comun_id },
      include: { horario_zona: true },
    });
    if (!zona || !zona.activa || zona.copropiedad_id !== unidad.copropiedad_id) {
      throw new NotFoundException('Zona no encontrada');
    }

    const inicio = aFechaBogota(data.inicio);
    if (Number.isNaN(inicio.getTime())) {
      throw new BadRequestException('Fecha no válida');
    }
    const minutosTurno = this.duracionDelTurno(zona.horario_zona, inicio);
    if (!minutosTurno) {
      throw new BadRequestException('inicio no corresponde a un turno de la zona');
    }
    const fin = new Date(inicio.getTime() + minutosTurno * 60_000);

    if (inicio.getTime() < Date.now() + zona.anticipacion_min_horas * 3_600_000) {
      throw new BadRequestException(
        `Debes reservar con al menos ${zona.anticipacion_min_horas} horas de anticipación`,
      );
    }

    const { inicioMes, finMes } = this.mesDe(inicio);
    const [bloqueo, cruce, delMes] = await Promise.all([
      this.prisma.bloqueo_zona.findFirst({
        where: { zona_comun_id: zona.id, inicio: { lt: fin }, fin: { gt: inicio } },
        select: { motivo: true },
      }),
      this.prisma.reserva.findFirst({
        where: { zona_comun_id: zona.id, estado: { in: VIVAS }, inicio: { lt: fin }, fin: { gt: inicio } },
        select: { id: true },
      }),
      zona.max_reservas_mes
        ? this.prisma.reserva.count({
            where: {
              zona_comun_id: zona.id,
              unidad_id: unidad.id,
              estado: { in: VIVAS },
              inicio: { gte: inicioMes, lt: finMes },
            },
          })
        : 0,
    ]);
    if (bloqueo) {
      throw new ConflictException(`La zona no está disponible en ese horario: ${bloqueo.motivo}`);
    }
    if (cruce) {
      throw new ConflictException('Ese turno ya está reservado');
    }
    if (zona.max_reservas_mes && delMes >= zona.max_reservas_mes) {
      throw new ConflictException(
        `La unidad ya alcanzó el máximo de ${zona.max_reservas_mes} reservas al mes en esta zona`,
      );
    }
    if (zona.bloquea_morosos && (await this.morosos.unidadEnMora(zona.copropiedad_id, unidad.id))) {
      throw new ConflictException('La unidad tiene saldo en mora: no puede reservar esta zona');
    }

    try {
      const reserva = await this.prisma.reserva.create({
        data: {
          zona_comun_id: zona.id,
          unidad_id: unidad.id,
          persona_id,
          inicio,
          fin,
          valor_reserva: zona.valor_reserva,
          valor_deposito: zona.valor_deposito,
          observacion: data.observacion?.trim() || null,
          // Sin aprobación manual queda aprobada de una vez
          ...(!zona.requiere_aprobacion && { estado: EstadoReserva.APROBADA, resuelto_en: new Date() }),
        },
        select: LISTA,
      });
      return this.respuesta(reserva);
    } catch (error) {
      // Dos solicitudes al tiempo para el mismo turno: gana la primera
      if (String(error).includes('ex_reserva_cruce')) {
        throw new ConflictException('Ese turno ya está reservado');
      }
      throw error;
    }
  }

  /** Historial de las unidades del residente. */
  async delResidente(usuario_id: number, filtro: FiltroReservasDto) {
    const { unidades } = await this.acceso.unidadesDe(usuario_id);
    return this.listar(
      { unidad_id: { in: unidades.map((unidad) => unidad.id) }, zona_comun_id: filtro.zonaId },
      filtro,
    );
  }

  async delaCopropiedad(copropiedad_id: number, filtro: FiltroReservasDto) {
    await this.validarCopropiedad(copropiedad_id);
    return this.listar({ zona_comun: { copropiedad_id }, zona_comun_id: filtro.zonaId }, filtro);
  }

  async findOne(copropiedad_id: number, id: number) {
    const reserva = await this.prisma.reserva.findUnique({
      where: { id, zona_comun: { copropiedad_id } },
      select: {
        ...LISTA,
        persona: { select: { nombres: true, apellidos: true, correo: true, telefono: true } },
      },
    });
    if (!reserva) {
      throw new NotFoundException('Reserva no encontrada');
    }
    return this.respuesta(reserva);
  }

  async aprobar(copropiedad_id: number, id: number, usuario_id: number) {
    await this.resolver(copropiedad_id, id, usuario_id, EstadoReserva.APROBADA, [EstadoReserva.PENDIENTE]);
    return this.findOne(copropiedad_id, id);
  }

  async rechazar(copropiedad_id: number, id: number, usuario_id: number) {
    await this.resolver(copropiedad_id, id, usuario_id, EstadoReserva.RECHAZADA, [EstadoReserva.PENDIENTE]);
    return this.findOne(copropiedad_id, id);
  }

  /** La administradora cancela cualquiera; el residente, solo las de sus unidades. */
  async cancelar(usuario_id: number, rol: Rol, id: number) {
    const unidades =
      rol === Rol.RESIDENTE ? (await this.acceso.unidadesDe(usuario_id)).unidades.map((u) => u.id) : undefined;
    const donde = { id, ...(unidades && { unidad_id: { in: unidades } }) };

    const { count } = await this.prisma.reserva.updateMany({
      where: { ...donde, estado: { in: VIVAS }, inicio: { gt: new Date() } },
      data: { estado: EstadoReserva.CANCELADA, resuelto_por: usuario_id, resuelto_en: new Date() },
    });
    if (count === 0) {
      const existe = await this.prisma.reserva.findFirst({ where: donde, select: { id: true } });
      if (!existe) {
        throw new NotFoundException('Reserva no encontrada');
      }
      throw new ConflictException('La reserva ya no se puede cancelar: ya pasó o ya fue resuelta');
    }

    const reserva = await this.prisma.reserva.findUniqueOrThrow({ where: { id }, select: LISTA });
    return this.respuesta(reserva);
  }

  // El cambio de estado va en una sola operación condicional: dos clics no la resuelven dos veces
  private async resolver(
    copropiedad_id: number,
    id: number,
    usuario_id: number,
    estado: EstadoReserva,
    desde: EstadoReserva[],
  ) {
    const { count } = await this.prisma.reserva.updateMany({
      where: { id, zona_comun: { copropiedad_id }, estado: { in: desde }, inicio: { gt: new Date() } },
      data: { estado, resuelto_por: usuario_id, resuelto_en: new Date() },
    });
    if (count === 0) {
      const existe = await this.prisma.reserva.findFirst({
        where: { id, zona_comun: { copropiedad_id } },
        select: { id: true },
      });
      if (!existe) {
        throw new NotFoundException('Reserva no encontrada');
      }
      throw new ConflictException('La reserva ya fue resuelta o su turno ya pasó');
    }
  }

  private async listar(where: Prisma.reservaWhereInput, filtro: FiltroReservasDto) {
    const pagina = filtro.pagina ?? 1;
    const condicion = { AND: [where, filtroEstado(filtro.estado)] };
    const [total, reservas] = await Promise.all([
      this.prisma.reserva.count({ where: condicion }),
      this.prisma.reserva.findMany({
        where: condicion,
        orderBy: { inicio: 'desc' },
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
        select: LISTA,
      }),
    ]);
    return {
      total,
      pagina,
      por_pagina: POR_PAGINA,
      reservas: reservas.map((reserva) => this.respuesta(reserva)),
    };
  }

  // Duración del turno si el instante es el inicio exacto de uno; si no, null
  private duracionDelTurno(
    horarios: { dia_semana: number; hora_inicio: Date; hora_fin: Date; duracion_turno_min: number }[],
    inicio: Date,
  ) {
    const { fecha, minutos } = enBogota(inicio);
    const diaSemana = new Date(`${fecha}T00:00:00Z`).getUTCDay() || 7;
    const horario = horarios.find((item) => {
      const desde = textoAMinutos(horaATexto(item.hora_inicio));
      const hasta = textoAMinutos(horaATexto(item.hora_fin));
      return (
        item.dia_semana === diaSemana &&
        minutos >= desde &&
        minutos < hasta &&
        (minutos - desde) % item.duracion_turno_min === 0
      );
    });
    return horario?.duracion_turno_min ?? null;
  }

  // El mes (de Bogotá) del turno, para contar el máximo mensual
  private mesDe(inicio: Date) {
    const [anio, mes] = enBogota(inicio).fecha.split('-').map(Number);
    const siguiente = mes === 12 ? `${anio + 1}-01` : `${anio}-${String(mes + 1).padStart(2, '0')}`;
    return {
      inicioMes: new Date(`${anio}-${String(mes).padStart(2, '0')}-01T00:00:00-05:00`),
      finMes: new Date(`${siguiente}-01T00:00:00-05:00`),
    };
  }

  private async validarCopropiedad(id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
  }

  private respuesta<T extends Omit<Fila, 'persona'>>(reserva: T) {
    return {
      ...reserva,
      estado: estadoVisible(reserva),
      valor_reserva: reserva.valor_reserva.toNumber(),
      valor_deposito: reserva.valor_deposito.toNumber(),
    };
  }
}
