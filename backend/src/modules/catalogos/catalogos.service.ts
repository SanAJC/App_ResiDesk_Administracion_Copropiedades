import {
  BadRequestException,
  ConflictException,
  Injectable,
  MethodNotAllowedException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateCiudadDto, UpdateCiudadDto } from './dto/ciudad.js';
import { CreateTipoDocumentoDto, UpdateTipoDocumentoDto } from './dto/tipo_documento.js';
import { CATALOGOS_SIMPLES, CatalogoSimple } from './utils/catalogo_simple.js';

type Registro = { id: number; nombre: string };

// Lo que comparten los modelos de Prisma de los catálogos simples
type ModeloSimple = {
  findMany(args: { orderBy: { nombre: 'asc' } }): Promise<Registro[]>;
  findUnique(args: { where: { id: number } | { nombre: string } }): Promise<Registro | null>;
  create(args: { data: { nombre: string } }): Promise<Registro>;
  update(args: { where: { id: number }; data: { nombre: string } }): Promise<Registro>;
  delete(args: { where: { id: number } }): Promise<Registro>;
};

@Injectable()
export class CatalogosService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Catálogos que solo tienen nombre ---

  findAll(catalogo: CatalogoSimple) {
    return this.modelo(catalogo).findMany({ orderBy: { nombre: 'asc' } });
  }

  async findOne(catalogo: CatalogoSimple, id: number) {
    return this.existente(await this.modelo(catalogo).findUnique({ where: { id } }));
  }

  async create(catalogo: CatalogoSimple, nombre: string) {
    await this.validarNombre(catalogo, nombre);
    return this.modelo(catalogo).create({ data: { nombre } });
  }

  async update(catalogo: CatalogoSimple, id: number, nombre: string) {
    this.validarEditable(catalogo);
    await this.findOne(catalogo, id);
    await this.validarNombre(catalogo, nombre, id);
    return this.modelo(catalogo).update({ where: { id }, data: { nombre } });
  }

  async remove(catalogo: CatalogoSimple, id: number) {
    this.validarEditable(catalogo);
    await this.findOne(catalogo, id);
    await this.borrar(() => this.modelo(catalogo).delete({ where: { id } }));
  }

  // --- Tipo de documento ---

  findTiposDocumento() {
    return this.prisma.tipo_documento.findMany({ orderBy: { nombre: 'asc' } });
  }

  async findTipoDocumento(id: number) {
    return this.existente(await this.prisma.tipo_documento.findUnique({ where: { id } }));
  }

  async createTipoDocumento(data: CreateTipoDocumentoDto) {
    await this.validarCodigo(data.codigo);
    return this.prisma.tipo_documento.create({ data });
  }

  async updateTipoDocumento(id: number, data: UpdateTipoDocumentoDto) {
    await this.findTipoDocumento(id);
    if (data.codigo) {
      await this.validarCodigo(data.codigo, id);
    }
    return this.prisma.tipo_documento.update({ where: { id }, data });
  }

  async removeTipoDocumento(id: number) {
    await this.findTipoDocumento(id);
    await this.borrar(() => this.prisma.tipo_documento.delete({ where: { id } }));
  }

  // --- Ciudad ---

  findCiudades() {
    return this.prisma.ciudad.findMany({ orderBy: { nombre: 'asc' } });
  }

  async findCiudad(id: number) {
    return this.existente(await this.prisma.ciudad.findUnique({ where: { id } }));
  }

  async createCiudad(data: CreateCiudadDto) {
    await this.validarCiudad(data.departamento_id, data.nombre);
    return this.prisma.ciudad.create({ data });
  }

  async updateCiudad(id: number, data: UpdateCiudadDto) {
    const actual = await this.findCiudad(id);
    await this.validarCiudad(
      data.departamento_id ?? actual.departamento_id,
      data.nombre ?? actual.nombre,
      id,
    );
    return this.prisma.ciudad.update({ where: { id }, data });
  }

  async removeCiudad(id: number) {
    await this.findCiudad(id);
    await this.borrar(() => this.prisma.ciudad.delete({ where: { id } }));
  }

  // --- Apoyo ---

  private modelo(catalogo: CatalogoSimple): ModeloSimple {
    return this.prisma[CATALOGOS_SIMPLES[catalogo].modelo] as unknown as ModeloSimple;
  }

  private existente<T>(registro: T | null): T {
    if (!registro) {
      throw new NotFoundException('Registro no encontrado');
    }
    return registro;
  }

  private validarEditable(catalogo: CatalogoSimple) {
    if (CATALOGOS_SIMPLES[catalogo].soloLectura) {
      throw new MethodNotAllowedException('Este catálogo es de solo lectura');
    }
  }

  /** `id` es el registro que se está editando, para no compararlo consigo mismo. */
  private async validarNombre(catalogo: CatalogoSimple, nombre: string, id?: number) {
    this.validarEditable(catalogo);
    const { maxNombre } = CATALOGOS_SIMPLES[catalogo];
    if (nombre.length > maxNombre) {
      throw new BadRequestException(`El nombre admite máximo ${maxNombre} caracteres`);
    }
    const otro = await this.modelo(catalogo).findUnique({ where: { nombre } });
    if (otro && otro.id !== id) {
      throw new ConflictException('El nombre ya existe');
    }
  }

  private async validarCodigo(codigo: string, id?: number) {
    const otro = await this.prisma.tipo_documento.findUnique({ where: { codigo } });
    if (otro && otro.id !== id) {
      throw new ConflictException('El código ya existe');
    }
  }

  private async validarCiudad(departamento_id: number, nombre: string, id?: number) {
    const otra = await this.prisma.ciudad.findUnique({
      where: { departamento_id_nombre: { departamento_id, nombre } },
    });
    if (otra && otra.id !== id) {
      throw new ConflictException('La ciudad ya existe en ese departamento');
    }
  }

  // La llave foránea (ON DELETE RESTRICT) es la que sabe si el registro está en uso
  private async borrar(eliminar: () => Promise<unknown>) {
    try {
      await eliminar();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException('No se puede borrar: el registro está en uso');
      }
      throw error;
    }
  }
}
