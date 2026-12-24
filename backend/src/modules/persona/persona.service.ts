import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreatePersonaDto, FiltroPersonaDto, UpdatePersonaDto } from './dto/persona.js';
import { normalizarDocumento } from './utils/documento.js';

const POR_PAGINA = 20;
const DETALLE = { tipo_documento: { select: { codigo: true } } } as const;
const EN_USO = 'No se puede borrar: la persona tiene información asociada';

@Injectable()
export class PersonaService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreatePersonaDto) {
    await this.validarDocumento(data.tipo_documento_id, data.numero_documento);
    return this.prisma.persona.create({ data, include: DETALLE });
  }

  async findAll({ buscar, pagina = 1 }: FiltroPersonaDto) {
    // Cada palabra debe aparecer en el documento, los nombres o los apellidos
    const palabras = buscar?.trim().split(/\s+/).filter(Boolean) ?? [];
    const where: Prisma.personaWhereInput = {
      AND: palabras.map((palabra) => ({
        OR: [
          { numero_documento: { contains: normalizarDocumento(palabra) } },
          { nombres: { contains: palabra, mode: 'insensitive' } },
          { apellidos: { contains: palabra, mode: 'insensitive' } },
        ],
      })),
    };

    const [datos, total] = await Promise.all([
      this.prisma.persona.findMany({
        where,
        include: DETALLE,
        orderBy: [{ apellidos: 'asc' }, { nombres: 'asc' }, { id: 'asc' }],
        skip: (pagina - 1) * POR_PAGINA,
        take: POR_PAGINA,
      }),
      this.prisma.persona.count({ where }),
    ]);

    return { datos, total, pagina, por_pagina: POR_PAGINA };
  }

  async findOne(id: number) {
    const persona = await this.prisma.persona.findUnique({ where: { id }, include: DETALLE });
    if (!persona) {
      throw new NotFoundException('Persona no encontrada');
    }
    return persona;
  }

  async update(id: number, data: UpdatePersonaDto) {
    const actual = await this.findOne(id);
    await this.validarDocumento(
      data.tipo_documento_id ?? actual.tipo_documento_id,
      data.numero_documento === undefined ? actual.numero_documento : data.numero_documento,
      id,
    );
    return this.prisma.persona.update({ where: { id }, data, include: DETALLE });
  }

  async remove(id: number) {
    // La base no impide estos dos: dejaría la cuenta suelta y borraría la autorización
    const persona = await this.prisma.persona.findUnique({
      where: { id },
      select: { usuario: { select: { id: true } }, _count: { select: { autorizacion_datos: true } } },
    });
    if (!persona) {
      throw new NotFoundException('Persona no encontrada');
    }
    if (persona.usuario || persona._count.autorizacion_datos > 0) {
      throw new ConflictException(EN_USO);
    }

    try {
      await this.prisma.persona.delete({ where: { id } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new ConflictException(EN_USO);
      }
      throw error;
    }
  }

  private async validarDocumento(
    tipo_documento_id: number,
    numero_documento: string | null | undefined,
    id?: number,
  ) {
    if (!numero_documento) {
      return;
    }
    const otra = await this.prisma.persona.findUnique({
      where: { tipo_documento_id_numero_documento: { tipo_documento_id, numero_documento } },
      select: { id: true },
    });
    if (otra && otra.id !== id) {
      throw new ConflictException('El documento ya está registrado');
    }
  }
}
