import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateZonaDto, UpdateZonaDto } from './dto/zona.js';
import { respuestaHorario } from './utils/horario.js';

// Los horarios vienen en la misma consulta, ordenados por día
const DETALLE = {
  horario_zona: { orderBy: [{ dia_semana: 'asc' }, { hora_inicio: 'asc' }] },
} satisfies Prisma.zona_comunInclude;

type ZonaConHorarios = Prisma.zona_comunGetPayload<{ include: typeof DETALLE }>;

@Injectable()
export class ZonaService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('zonas') private readonly fotos: StorageDisk,
  ) {}

  async create(copropiedad_id: number, data: CreateZonaDto) {
    await this.validarCopropiedad(copropiedad_id);
    const nombre = this.limpiarNombre(data.nombre);
    await this.validarNombre(copropiedad_id, nombre);

    const zona = await this.prisma.zona_comun.create({
      data: { ...data, nombre, copropiedad_id },
      include: DETALLE,
    });
    return this.respuesta(zona);
  }

  async findAll(copropiedad_id: number, activa?: boolean) {
    await this.validarCopropiedad(copropiedad_id);
    const zonas = await this.prisma.zona_comun.findMany({
      where: { copropiedad_id, activa },
      include: DETALLE,
      orderBy: { nombre: 'asc' },
    });
    return zonas.map((zona) => this.respuesta(zona));
  }

  /** Las zonas activas de las copropiedades de un residente. */
  async findActivas(copropiedadIds: number[]) {
    const zonas = await this.prisma.zona_comun.findMany({
      where: { copropiedad_id: { in: copropiedadIds }, activa: true },
      include: DETALLE,
      orderBy: [{ copropiedad_id: 'asc' }, { nombre: 'asc' }],
    });
    return zonas.map((zona) => this.respuesta(zona));
  }

  async findOne(copropiedad_id: number, id: number) {
    return this.respuesta(await this.buscar(copropiedad_id, id));
  }

  async update(copropiedad_id: number, id: number, data: UpdateZonaDto) {
    await this.buscar(copropiedad_id, id);
    const nombre = data.nombre === undefined ? undefined : this.limpiarNombre(data.nombre);
    if (nombre !== undefined) {
      await this.validarNombre(copropiedad_id, nombre, id);
    }

    const zona = await this.prisma.zona_comun.update({
      where: { id },
      data: { ...data, nombre },
      include: DETALLE,
    });
    return this.respuesta(zona);
  }

  // Con reservas registradas no se borra (queda el historial): se desactiva
  async remove(copropiedad_id: number, id: number) {
    const { foto_url } = await this.buscar(copropiedad_id, id);
    try {
      await this.prisma.zona_comun.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('La zona tiene reservas: desactívala en lugar de borrarla');
      }
      throw error;
    }
    await this.borrarArchivo(foto_url);
  }

  /** El archivo ya está en disco cuando llega aquí: si algo falla, se borra. */
  async updateFoto(copropiedad_id: number, id: number, key: string) {
    let anterior: string | null;
    let zona;
    try {
      anterior = (await this.buscar(copropiedad_id, id)).foto_url;
      zona = await this.prisma.zona_comun.update({
        where: { id },
        data: { foto_url: this.fotos.url(key) },
        include: DETALLE,
      });
    } catch (error) {
      await this.fotos.delete(key);
      throw error;
    }

    await this.borrarArchivo(anterior);
    return this.respuesta(zona);
  }

  /** La zona debe existir y ser de esa copropiedad; lo usan también horarios y bloqueos. */
  async buscar(copropiedad_id: number, id: number) {
    const zona = await this.prisma.zona_comun.findUnique({
      where: { id, copropiedad_id },
      include: DETALLE,
    });
    if (!zona) {
      throw new NotFoundException('Zona no encontrada');
    }
    return zona;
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

  private limpiarNombre(nombre: string) {
    const limpio = nombre.trim();
    if (limpio === '') {
      throw new BadRequestException('El nombre no puede estar vacío');
    }
    return limpio;
  }

  private async validarNombre(copropiedad_id: number, nombre: string, id?: number) {
    const otra = await this.prisma.zona_comun.findUnique({
      where: { copropiedad_id_nombre: { copropiedad_id, nombre } },
      select: { id: true },
    });
    if (otra && otra.id !== id) {
      throw new ConflictException('Ya existe una zona con ese nombre en la copropiedad');
    }
  }

  private async borrarArchivo(url: string | null) {
    if (url) {
      await this.fotos.delete(url.slice(url.lastIndexOf('/') + 1));
    }
  }

  private respuesta({ horario_zona, ...zona }: ZonaConHorarios) {
    return {
      ...zona,
      valor_reserva: zona.valor_reserva.toNumber(),
      valor_deposito: zona.valor_deposito.toNumber(),
      horarios: horario_zona.map((horario) => respuestaHorario(horario)),
    };
  }
}
