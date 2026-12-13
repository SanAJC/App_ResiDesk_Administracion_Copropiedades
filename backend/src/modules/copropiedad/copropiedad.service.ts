import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import { PrismaService } from '../../database/prisma.service.js';
import { CreateCopropiedadDto, UpdateCopropiedadDto } from './dto/copropiedad.js';
import { generarCodigo } from './utils/codigo.js';

const DETALLE = {
  ciudad: { select: { nombre: true, departamento: { select: { nombre: true } } } },
  _count: { select: { unidad: true } },
} as const;

@Injectable()
export class CopropiedadService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('logos') private readonly logos: StorageDisk,
  ) {}

  async create(data: CreateCopropiedadDto) {
    await this.validarNit(data.nit);
    const copropiedad = await this.prisma.copropiedad.create({
      data: { ...data, codigo_registro: generarCodigo() },
      include: DETALLE,
    });
    return this.respuesta(copropiedad);
  }

  async findAll(activa?: boolean) {
    const copropiedades = await this.prisma.copropiedad.findMany({
      where: { activa },
      include: DETALLE,
      orderBy: { nombre: 'asc' },
    });
    return copropiedades.map((copropiedad) => this.respuesta(copropiedad));
  }

  async findOne(id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id },
      include: DETALLE,
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
    return this.respuesta(copropiedad);
  }

  async update(id: number, data: UpdateCopropiedadDto) {
    await this.findOne(id);
    if (data.nit) {
      await this.validarNit(data.nit, id);
    }
    const copropiedad = await this.prisma.copropiedad.update({
      where: { id },
      data,
      include: DETALLE,
    });
    return this.respuesta(copropiedad);
  }

  /** El código anterior deja de servir; las cuentas ya creadas no cambian. */
  async renovarCodigo(id: number) {
    await this.findOne(id);
    const copropiedad = await this.prisma.copropiedad.update({
      where: { id },
      data: { codigo_registro: generarCodigo() },
      include: DETALLE,
    });
    return this.respuesta(copropiedad);
  }

  /** El archivo ya está en disco cuando llega aquí: si algo falla, se borra. */
  async updateLogo(id: number, key: string) {
    let anterior: string | null;
    let copropiedad;
    try {
      anterior = (await this.findOne(id)).logo_url;
      copropiedad = await this.prisma.copropiedad.update({
        where: { id },
        data: { logo_url: this.logos.url(key) },
        include: DETALLE,
      });
    } catch (error) {
      await this.logos.delete(key);
      throw error;
    }

    if (anterior) {
      await this.logos.delete(anterior.slice(anterior.lastIndexOf('/') + 1));
    }
    return this.respuesta(copropiedad);
  }

  private async validarNit(nit: string, id?: number) {
    const otra = await this.prisma.copropiedad.findUnique({ where: { nit }, select: { id: true } });
    if (otra && otra.id !== id) {
      throw new ConflictException('El NIT ya está registrado');
    }
  }

  private respuesta<T extends { _count: { unidad: number } }>({ _count, ...copropiedad }: T) {
    return { ...copropiedad, numero_unidades: _count.unidad };
  }
}
