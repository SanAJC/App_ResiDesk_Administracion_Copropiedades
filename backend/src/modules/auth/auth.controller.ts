import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UnauthorizedException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.js';
import { RegisterDto } from './dto/register.js';
import { type Registro, RegisterPipe } from './pipes/register.pipe.js';
import { clearAuthCookies, REFRESH_COOKIE, setAuthCookies } from './utils/cookies.js';
import { Accion } from '../../common/logs/accion.decorator.js';
import { LIMITE_ACCESO, LIMITE_RENOVAR } from '../../common/limites.js';
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  me(@Req() req: Request) {
    return this.authService.perfil(req.user!.userId);
  }

  @Accion('Cuenta registrada')
  @Throttle(LIMITE_ACCESO)
  @Post('register')
  register(@Body(RegisterPipe) data: RegisterDto) {
    // RegisterPipe ya añadió la copropiedad del código
    return this.authService.register(data as Registro);
  }

  @Accion('Inicio de sesión')
  @Throttle(LIMITE_ACCESO)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() data: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, ...tokens } = await this.authService.login(data);
    setAuthCookies(res, tokens);
    return { user };
  }

  @Throttle(LIMITE_RENOVAR)
  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken: string | undefined = req.cookies?.[REFRESH_COOKIE];
    if (!refreshToken) {
      throw new UnauthorizedException('Sesión cerrada o expirada');
    }
    setAuthCookies(res, await this.authService.refresh(refreshToken));
  }

  @Accion('Cierre de sesión')
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    // req.user lo deja AuthMiddleware
    await this.authService.logout(req.user!.sessionId);
    clearAuthCookies(res);
  }
}
