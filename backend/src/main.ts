import { ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import { AppModule, ObserveInstrument } from './app.module.js';
import { AccionesInterceptor } from './common/logs/acciones.interceptor.js';
import { ErroresFilter } from './common/logs/errores.filter.js';
import { logPeticiones } from './common/logs/peticiones.middleware.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    instrument: ObserveInstrument,
    rawBody: true,
  });
  const proxy = process.env.TRUST_PROXY;
  if (proxy) app.set('trust proxy', /^\d+$/.test(proxy) ? Number(proxy) : proxy);
  app.enableCors({
    origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(','),
    credentials: true,
  });
  if (process.env.NODE_ENV !== 'production') app.use(logPeticiones);
  app.use(cookieParser());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalInterceptors(new AccionesInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new ErroresFilter(app.getHttpAdapter()));
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
