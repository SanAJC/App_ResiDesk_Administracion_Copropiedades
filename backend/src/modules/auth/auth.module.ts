import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { DatabaseModule } from '../../database/database.module.js';
import { AuthMiddleware } from './middlewares/jwt.middleware.js';
import { JwtService } from './utils/jwt_generated.js';
import { RolesGuard } from './guards/roles.guard.js';

@Module({
  imports: [DatabaseModule],
  controllers: [AuthController],
  providers: [AuthService, JwtService, { provide: APP_GUARD, useClass: RolesGuard }],
  exports: [JwtService],
})
export class AuthModule implements NestModule {
  // Protege toda la API, salvo las rutas excluidas
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: 'auth/register', method: RequestMethod.POST },
        { path: 'auth/login', method: RequestMethod.POST },
        { path: 'auth/refresh', method: RequestMethod.POST },
        { path: 'catalogos/tipo-documento', method: RequestMethod.GET },
        { path: 'copropiedad/logo/:file', method: RequestMethod.GET },
        { path: 'reservas/zonas/foto/:file', method: RequestMethod.GET },
        { path: 'recordatorios/webhook/resend', method: RequestMethod.POST },
      )
      .forRoutes('{*path}');
  }
}
