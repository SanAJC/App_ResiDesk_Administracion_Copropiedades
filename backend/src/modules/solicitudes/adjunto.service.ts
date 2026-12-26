import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDisk, StorageDisk } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoSolicitud, Rol } from '../../generated/prisma/enums.js';
import { AccesoService } from '../persona/acceso.service.js';
import { MAX_FOTOS } from './utils/foto.js';

@Injectable()
export class AdjuntoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly acceso: AccesoService,
    @InjectDisk('solicitudes') private readonly fotos: StorageDisk,
  ) {}

  /** El archivo ya está en disco cuando llega aquí: si algo falla, se borra. */
  async subir(usuario_id: number, solicitud_id: number, archivo: StoredUpload) {
    try {
      const { unidades } = await this.acceso.unidadesDe(usuario_id);
      const solicitud = await this.prisma.solicitud.findUnique({
        where: { id: solicitud_id, unidad_id: { in: unidades.map((unidad) => unidad.id) } },
        select: { estado: true, _count: { select: { adjunto_solicitud: true } } },
      });
      if (!solicitud) {
        throw new NotFoundException('Solicitud no encontrada');
      }
      if (solicitud.estado === EstadoSolicitud.CERRADA) {
        throw new ConflictException('La solicitud está cerrada');
      }
      if (solicitud._count.adjunto_solicitud >= MAX_FOTOS) {
        throw new ConflictException(`Una solicitud admite máximo ${MAX_FOTOS} fotos`);
      }

      return await this.prisma.adjunto_solicitud.create({
        data: {
          solicitud_id,
          nombre_archivo: archivo.originalname.slice(0, 200),
          url: archivo.key,
          tipo_mime: archivo.contentType,
        },
        select: { id: true, nombre_archivo: true, tipo_mime: true },
      });
    } catch (error) {
      await this.fotos.delete(archivo.key);
      throw error;
    }
  }

  /** Dónde está el archivo, si quien lo pide puede verlo. */
  async ubicar(usuario_id: number, rol: Rol, solicitud_id: number, id: number) {
    const unidades =
      rol === Rol.RESIDENTE ? (await this.acceso.unidadesDe(usuario_id)).unidades.map((u) => u.id) : undefined;

    const adjunto = await this.prisma.adjunto_solicitud.findUnique({
      where: { id, solicitud_id, ...(unidades && { solicitud: { unidad_id: { in: unidades } } }) },
      select: { url: true },
    });
    if (!adjunto) {
      throw new NotFoundException('Foto no encontrada');
    }
    return { disco: this.fotos, key: adjunto.url };
  }
}
