import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoReserva } from '../../generated/prisma/enums.js';
import { CreateBloqueoDto } from './dto/bloqueo.js';
import { aFechaBogota } from './utils/fecha.js';
import { ZonaService } from './zona.service.js';

@Injectable()
export class BloqueoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly zonas: ZonaService,
  ) {}

  async create(copropiedad_id: number, zona_comun_id: number, data: CreateBloqueoDto) {
    await this.zonas.buscar(copropiedad_id, zona_comun_id);
    const inicio = aFechaBogota(data.inicio);
    const fin = aFechaBogota(data.fin);
    const motivo = data.motivo.trim();

    if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime())) {
      throw new BadRequestException('Fecha no válida');
    }
    if (fin <= inicio) {
      throw new BadRequestException('fin debe ser posterior a inicio');
    }
    if (motivo === '') {
      throw new BadRequestException('El motivo no puede estar vacío');
    }

    // Bloquear sobre una reserva viva la dejaría sin sentido: primero se cancela
    const reserva = await this.prisma.reserva.findFirst({
      where: {
        zona_comun_id,
        estado: { in: [EstadoReserva.PENDIENTE, EstadoReserva.APROBADA] },
        inicio: { lt: fin },
        fin: { gt: inicio },
      },
      select: { id: true },
    });
    if (reserva) {
      throw new ConflictException('Hay reservas en ese rango: cancélalas antes de bloquear');
    }

    return this.prisma.bloqueo_zona.create({ data: { zona_comun_id, inicio, fin, motivo } });
  }

  // Solo los vigentes y futuros: los que ya terminaron no aportan
  async findAll(copropiedad_id: number, zona_comun_id: number) {
    await this.zonas.buscar(copropiedad_id, zona_comun_id);
    return this.prisma.bloqueo_zona.findMany({
      where: { zona_comun_id, fin: { gt: new Date() } },
      orderBy: { inicio: 'asc' },
    });
  }

  async remove(copropiedad_id: number, zona_comun_id: number, id: number) {
    const bloqueo = await this.prisma.bloqueo_zona.findUnique({
      where: { id, zona_comun_id, zona_comun: { copropiedad_id } },
      select: { id: true },
    });
    if (!bloqueo) {
      throw new NotFoundException('Bloqueo no encontrado');
    }
    await this.prisma.bloqueo_zona.delete({ where: { id } });
  }
}
