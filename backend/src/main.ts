import { ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AccionesInterceptor } from './common/logs/acciones.interceptor.js';
import { ErroresFilter } from './common/logs/errores.filter.js';
import { logPeticiones } from './common/logs/peticiones.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
    // El webhook de Resend se firma sobre el cuerpo sin modificar
    rawBody: true,
  });
  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(','),
    credentials: true,
  });
  // En producción las peticiones ya las registra Observe. En desarrollo va primero
  // para anotar también lo que se rechaza después.
  if (process.env.NODE_ENV !== 'production') app.use(logPeticiones);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalInterceptors(new AccionesInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new ErroresFilter(app.getHttpAdapter()));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
