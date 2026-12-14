import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { StorageModule } from '@nestjs/storage';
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
    // Distributed tracing, auto-correlated logs, request/job metrics, error
    // telemetry, alarms, and more — out of the box. Sign up at https://observe.nestjs.com,
    // then run `npx @nestjs/observe link` to write your key pair into .env.
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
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
})
export class AppModule {}
