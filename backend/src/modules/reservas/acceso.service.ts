import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { hoy } from '../persona/utils/fecha.js';

/** Qué unidades puede usar un residente: las que tiene vinculadas hoy. */
@Injectable()
export class AccesoService {
  constructor(private readonly prisma: PrismaService) {}

  async unidadesDe(usuario_id: number) {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: usuario_id },
      select: {
        persona_id: true,
        persona: {
          select: {
            unidad_persona: {
              where: { OR: [{ fecha_fin: null }, { fecha_fin: { gte: new Date(hoy()) } }] },
              select: { unidad: { select: { id: true, codigo: true, copropiedad_id: true } } },
            },
          },
        },
      },
    });
    if (!usuario?.persona_id || !usuario.persona) {
      throw new ForbiddenException('Tu usuario no está vinculado a una persona');
    }

    // Una persona puede estar en la misma unidad con varios vínculos
    const unidades = new Map(
      usuario.persona.unidad_persona.map(({ unidad }) => [unidad.id, unidad]),
    );
    return { persona_id: usuario.persona_id, unidades: [...unidades.values()] };
  }
}
