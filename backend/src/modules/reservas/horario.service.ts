import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { horaATexto } from '../recordatorios/utils/tiempo.js';
import { CreateHorarioDto, UpdateHorarioDto } from './dto/horario.js';
import { aHora, respuestaHorario, textoAMinutos } from './utils/horario.js';
import { ZonaService } from './zona.service.js';

type Datos = {
  dia_semana: number;
  hora_inicio: string;
  hora_fin: string;
  duracion_turno_min: number;
};

@Injectable()
export class HorarioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly zonas: ZonaService,
  ) {}

  async create(copropiedad_id: number, zona_comun_id: number, data: CreateHorarioDto) {
    await this.zonas.buscar(copropiedad_id, zona_comun_id);
    await this.validar(zona_comun_id, data);

    const horario = await this.prisma.horario_zona.create({
      data: {
        zona_comun_id,
        dia_semana: data.dia_semana,
        hora_inicio: aHora(data.hora_inicio),
        hora_fin: aHora(data.hora_fin),
        duracion_turno_min: data.duracion_turno_min,
      },
    });
    return respuestaHorario(horario);
  }

  async findAll(copropiedad_id: number, zona_comun_id: number) {
    await this.zonas.buscar(copropiedad_id, zona_comun_id);
    const horarios = await this.prisma.horario_zona.findMany({
      where: { zona_comun_id },
      orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }],
    });
    return horarios.map((horario) => respuestaHorario(horario));
  }

  async update(copropiedad_id: number, zona_comun_id: number, id: number, data: UpdateHorarioDto) {
    const actual = await this.buscar(copropiedad_id, zona_comun_id, id);
    const final: Datos = {
      dia_semana: data.dia_semana ?? actual.dia_semana,
      hora_inicio: data.hora_inicio ?? horaATexto(actual.hora_inicio),
      hora_fin: data.hora_fin ?? horaATexto(actual.hora_fin),
      duracion_turno_min: data.duracion_turno_min ?? actual.duracion_turno_min,
    };
    await this.validar(zona_comun_id, final, id);

    const horario = await this.prisma.horario_zona.update({
      where: { id },
      data: {
        dia_semana: final.dia_semana,
        hora_inicio: aHora(final.hora_inicio),
        hora_fin: aHora(final.hora_fin),
        duracion_turno_min: final.duracion_turno_min,
      },
    });
    return respuestaHorario(horario);
  }

  // Las reservas ya hechas se conservan: guardan su propia fecha y hora
  async remove(copropiedad_id: number, zona_comun_id: number, id: number) {
    await this.buscar(copropiedad_id, zona_comun_id, id);
    await this.prisma.horario_zona.delete({ where: { id } });
  }

  private async buscar(copropiedad_id: number, zona_comun_id: number, id: number) {
    const horario = await this.prisma.horario_zona.findUnique({
      where: { id, zona_comun_id, zona_comun: { copropiedad_id } },
    });
    if (!horario) {
      throw new NotFoundException('Horario no encontrado');
    }
    return horario;
  }

  // Los turnos deben caber exactos en el horario y no cruzarse con otro del mismo día
  private async validar(zona_comun_id: number, datos: Datos, id?: number) {
    const inicio = textoAMinutos(datos.hora_inicio);
    const fin = textoAMinutos(datos.hora_fin);
    if (fin <= inicio) {
      throw new BadRequestException('hora_fin debe ser posterior a hora_inicio');
    }
    if ((fin - inicio) % datos.duracion_turno_min !== 0) {
      throw new BadRequestException(
        'El horario debe dividirse en turnos exactos de duracion_turno_min',
      );
    }

    const delDia = await this.prisma.horario_zona.findMany({
      where: { zona_comun_id, dia_semana: datos.dia_semana, id: id ? { not: id } : undefined },
      select: { hora_inicio: true, hora_fin: true },
    });
    const cruza = delDia.some(
      (otro) =>
        textoAMinutos(horaATexto(otro.hora_inicio)) < fin &&
        textoAMinutos(horaATexto(otro.hora_fin)) > inicio,
    );
    if (cruza) {
      throw new ConflictException('El horario se cruza con otro de la zona en ese día');
    }
  }
}
