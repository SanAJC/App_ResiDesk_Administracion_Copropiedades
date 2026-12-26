import { Logger } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

const logger = new Logger('HTTP');

// Una línea por petición, al terminar de responder
export function logPeticiones(req: Request, res: Response, next: NextFunction) {
  const inicio = Date.now();

  res.on('finish', () => {
    // Las OPTIONS son la consulta previa de CORS del navegador
    if (req.method === 'OPTIONS') return;

    let linea = `${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`;
    if (req.user) linea += ` usuario=${req.user.userId}`;
    if (res.locals.error) linea += ` - ${res.locals.error}`;

    if (res.statusCode >= 500) logger.error(linea);
    else if (res.statusCode >= 400) logger.warn(linea);
    else logger.log(linea);
  });

  next();
}
