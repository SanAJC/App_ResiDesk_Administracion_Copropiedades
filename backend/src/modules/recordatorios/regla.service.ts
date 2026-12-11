import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateReglaDto, UpdateReglaDto } from './dto/regla.js';
import { FRANJA_DESDE, FRANJA_HASTA, horaATexto } from './utils/tiempo.js';

type Hora = { hora_envio: Date };

@Injectable()
export class ReglaService {
  constructor(private readonly prisma: PrismaService) {}

  async create(copropiedad_id: number, data: CreateReglaDto) {
    await this.validarCopropiedad(copropiedad_id);
    this.validarHora(data.hora_envio);
    const nombre = this.limpiarNombre(data.nombre);
    const { hora_envio, ...resto } = data;
    this.validarMora(resto.dias_mora_desde ?? 0, resto.dias_mora_hasta);

    const regla = await this.prisma.regla_recordatorio.create({
      data: {
        ...resto,
        nombre,
        copropiedad_id,
        ...(hora_envio && { hora_envio: this.aHora(hora_envio) }),
      },
    });
    return this.respuesta(regla);
  }

  async findAll(copropiedad_id: number) {
    await this.validarCopropiedad(copropiedad_id);
    const reglas = await this.prisma.regla_recordatorio.findMany({
      where: { copropiedad_id },
      orderBy: [{ dia_envio_mes: 'asc' }, { hora_envio: 'asc' }],
    });
    return reglas.map((regla) => this.respuesta(regla));
  }

  async findOne(copropiedad_id: number, id: number) {
    return this.respuesta(await this.buscar(copropiedad_id, id));
  }

  async update(copropiedad_id: number, id: number, data: UpdateReglaDto) {
    const actual = await this.buscar(copropiedad_id, id);
    this.validarHora(data.hora_envio);
    const nombre = data.nombre === undefined ? undefined : this.limpiarNombre(data.nombre);
    const { hora_envio, ...resto } = data;

    this.validarMora(
      resto.dias_mora_desde ?? actual.dias_mora_desde,
      resto.dias_mora_hasta === undefined ? actual.dias_mora_hasta : resto.dias_mora_hasta,
    );

    const regla = await this.prisma.regla_recordatorio.update({
      where: { id },
      data: { ...resto, nombre, ...(hora_envio && { hora_envio: this.aHora(hora_envio) }) },
    });
    return this.respuesta(regla);
  }

  // Los lotes ya enviados se conservan sin regla
  async remove(copropiedad_id: number, id: number) {
    await this.buscar(copropiedad_id, id);
    await this.prisma.regla_recordatorio.delete({ where: { id } });
  }

  private async buscar(copropiedad_id: number, id: number) {
    const regla = await this.prisma.regla_recordatorio.findUnique({
      where: { id, copropiedad_id },
    });
    if (!regla) {
      throw new NotFoundException('Regla no encontrada');
    }
    return regla;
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

  private validarMora(desde: number, hasta: number | null | undefined) {
    if (hasta != null && hasta < desde) {
      throw new BadRequestException('dias_mora_hasta no puede ser menor que dias_mora_desde');
    }
  }

  private validarHora(hora?: string) {
    if (hora) {
      const [h, m] = hora.split(':').map(Number);
      if (h * 60 + m < FRANJA_DESDE || h * 60 + m > FRANJA_HASTA) {
        throw new BadRequestException('La hora de envío debe estar entre 07:00 y 19:00');
      }
    }
  }

  private limpiarNombre(nombre: string) {
    const limpio = nombre.trim();
    if (limpio === '') {
      throw new BadRequestException('El nombre no puede estar vacío');
    }
    return limpio;
  }

  private aHora(hora: string) {
    return new Date(`1970-01-01T${hora}:00.000Z`);
  }

  private respuesta<T extends Hora>(regla: T) {
    return { ...regla, hora_envio: horaATexto(regla.hora_envio) };
  }
}
