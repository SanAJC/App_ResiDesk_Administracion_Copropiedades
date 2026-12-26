import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { tap } from 'rxjs';
import { Accion } from './accion.decorator.js';

type Resultado = { id?: number; user?: { id?: number } } | undefined;

@Injectable()
export class AccionesInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Acción');

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const accion = this.reflector.get(Accion, context.getHandler());
    if (!accion) return next.handle();

    const req = context.switchToHttp().getRequest<Request>();

    // Solo se ejecuta si la acción terminó bien
    return next.handle().pipe(
      tap((resultado: Resultado) => {
        const datos = Object.entries(req.params).map(([nombre, valor]) => `${nombre}=${String(valor)}`);
        if (req.method === 'POST' && resultado?.id && resultado.id !== Number(req.params.id)) {
          datos.push(`nuevo=${resultado.id}`);
        }
        // En el inicio de sesión aún no hay req.user
        const usuario = req.user?.userId ?? resultado?.user?.id;
        if (usuario) datos.push(`usuario=${usuario}`);

        this.logger.log(`${accion} ${datos.join(' ')}`);
      }),
    );
  }
}
