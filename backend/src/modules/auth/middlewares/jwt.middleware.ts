import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';
import { ACCESS_COOKIE } from '../utils/cookies.js';
import { type AuthUser, JwtService } from '../utils/jwt_generated.js';

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(private readonly jwtService: JwtService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const token: string | undefined = req.cookies?.[ACCESS_COOKIE];
    if (!token) {
      throw new UnauthorizedException('Token is missing');
    }

    // Lanza 401 si el token o la sesión no valen; un fallo de base de datos no se disfraza de 401
    req.user = await this.jwtService.validateAccessToken(token);
    next();
  }
}
