import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import { PrismaService } from '../../database/prisma.service.js';
import { Rol } from '../../generated/prisma/enums.js';
import { AccesoService } from '../persona/acceso.service.js';
import { AvisoService, DATOS_AVISO } from './aviso.service.js';
import { MAX_DOCUMENTOS } from './utils/documento.js';

@Injectable()
export class DocumentoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
    @InjectDisk('asambleas') private readonly disco: StorageDisk,
    private readonly aviso: AvisoService,
  ) {}

  /** El archivo ya está en disco cuando llega aquí: si algo falla, se borra. */
  async subir(copropiedad_id: number, asamblea_id: number, archivo: StoredUpload, nombre?: string) {
    try {
      const asamblea = await this.prisma.asamblea.findUnique({
        where: { id: asamblea_id, copropiedad_id },
        select: { ...DATOS_AVISO, _count: { select: { documento_asamblea: true } } },
      });
      if (!asamblea) {
        throw new NotFoundException('Asamblea no encontrada');
      }
      if (asamblea._count.documento_asamblea >= MAX_DOCUMENTOS) {
        throw new ConflictException(`Una asamblea admite máximo ${MAX_DOCUMENTOS} documentos`);
      }

      const documento = await this.prisma.documento_asamblea.create({
        data: {
          asamblea_id,
          nombre: (nombre?.trim() || archivo.originalname).slice(0, 150),
          url: archivo.key,
        },
        select: { id: true, nombre: true },
      });
      void this.aviso.avisar(asamblea, 'cambio');
      return documento;
    } catch (error) {
      await this.disco.delete(archivo.key);
      throw error;
    }
  }

  async quitar(copropiedad_id: number, asamblea_id: number, id: number) {
    const documento = await this.prisma.documento_asamblea.findUnique({
      where: { id, asamblea_id, asamblea: { copropiedad_id } },
      select: { url: true, asamblea: { select: DATOS_AVISO } },
    });
    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }
    await this.prisma.documento_asamblea.delete({ where: { id } });
    await this.disco.delete(documento.url);
    void this.aviso.avisar(documento.asamblea, 'cambio');
  }

  /** Dónde está el archivo, si quien lo pide puede verlo. */
  async ubicar(usuario_id: number, rol: Rol, asamblea_id: number, id: number) {
    const copropiedades =
      rol === Rol.RESIDENTE
        ? [...new Set((await this.acceso.unidadesDe(usuario_id)).unidades.map((u) => u.copropiedad_id))]
        : undefined;

    const documento = await this.prisma.documento_asamblea.findUnique({
      where: {
        id,
        asamblea_id,
        ...(copropiedades && { asamblea: { copropiedad_id: { in: copropiedades } } }),
      },
      select: { url: true },
    });
    if (!documento) {
      throw new NotFoundException('Documento no encontrado');
    }
    return { disco: this.disco, key: documento.url };
  }
}
