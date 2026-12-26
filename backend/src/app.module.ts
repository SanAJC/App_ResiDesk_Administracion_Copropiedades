import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { createObserveModule } from '@nestjs/observe';
import { StorageModule } from '@nestjs/storage';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { DatabaseModule } from './database/database.module.js';
import { MailModule } from './mail/mail.module.js';
import { storageOptions } from './storage/storage.options.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { CopropiedadModule } from './modules/copropiedad/copropiedad.module.js';
import { UnidadModule } from './modules/unidad/unidad.module.js';
import { PersonaModule } from './modules/persona/persona.module.js';
import { CatalogosModule } from './modules/catalogos/catalogos.module.js';
import { CarteraModule } from './modules/cartera/cartera.module.js';
import { ReservasModule } from './modules/reservas/reservas.module.js';
import { RecordatoriosModule } from './modules/recordatorios/recordatorios.module.js';
import { SolicitudesModule } from './modules/solicitudes/solicitudes.module.js';
import { AsambleasModule } from './modules/asambleas/asambleas.module.js';
import { NotificacionesModule } from './modules/notificaciones/notificaciones.module.js';
import { PanelModule } from './modules/panel/panel.module.js';


export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    // Límite general: por usuario si hay sesión (AuthMiddleware corre antes que los guards) o por IP
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      getTracker: (req) => (req.user ? `usuario:${req.user.userId}` : `ip:${req.ip}`),
      errorMessage: 'Demasiadas solicitudes, intenta de nuevo en un momento',
    }),
    DatabaseModule,
    MailModule,
    StorageModule.forRootAsync({ useFactory: storageOptions }),
    AuthModule,
    CopropiedadModule,
    UnidadModule,
    PersonaModule,
    CatalogosModule,
    CarteraModule,
    ReservasModule,
    RecordatoriosModule,
    SolicitudesModule,
    AsambleasModule,
    NotificacionesModule,
    PanelModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
