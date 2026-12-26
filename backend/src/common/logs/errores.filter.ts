import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import type { Response } from 'express';

// Guarda el mensaje del error para la línea de la petición; la respuesta no cambia
@Catch()
export class ErroresFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException) {
      const cuerpo = exception.getResponse() as string | { message?: string | string[] };
      const mensaje = typeof cuerpo === 'string' ? cuerpo : cuerpo.message;
      const res = host.switchToHttp().getResponse<Response>();
      res.locals.error = [mensaje].flat().join(', ');
    }
    super.catch(exception, host);
  }
}
