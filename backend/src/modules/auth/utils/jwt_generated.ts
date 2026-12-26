import { Injectable, UnauthorizedException } from "@nestjs/common";
import jwt from 'jsonwebtoken';
import { randomUUID, createHash } from 'crypto';
import { PrismaService } from '../../../database/prisma.service.js';
import { Rol } from '../../../generated/prisma/enums.js';

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
}

export interface AuthUser {
    userId: number;
    role: Rol;
    sessionId: string;
}

interface TokenPayload extends jwt.JwtPayload {
    userId: number;
    sid: string;
    type: 'access' | 'refresh';
}

function requireEnv(name: string): string {
    const value = process.env[name];
    if (!value) {
        throw new Error(`${name} no está definida`);
    }
    return value;
}

@Injectable()
export class JwtService {

    constructor(private readonly prisma: PrismaService) {}

    private readonly jwtSecret = requireEnv('JWT_SECRET');
    private readonly jwtRefreshSecret = requireEnv('JWT_REFRESH_SECRET');
    private readonly accessTokenTtl = process.env.JWT_ACCESS_EXPIRES_IN ?? '15m';
    private readonly refreshTokenTtl = process.env.JWT_REFRESH_EXPIRES_IN ?? '7d';


    hashToken(token: string): string {
        return createHash('sha256').update(token).digest('hex');
    }

    generateAccessToken(userId: number, role: Rol, sessionId: string): string {
        return jwt.sign(
          { userId, role, sid: sessionId, type: 'access', jti: randomUUID() },
          this.jwtSecret,
          { expiresIn: this.accessTokenTtl as jwt.SignOptions['expiresIn'] },
        );
    }

    /** Login: abre una sesión y entrega el primer par de tokens. */
    async createSession(userId: number, role: Rol): Promise<TokenPair> {
        const sessionId = randomUUID();
        const { refreshToken, expiresAt } = this.generateRefreshToken(userId, sessionId);

        await this.prisma.sesion.create({
          data: {
            id: sessionId,
            usuario_id: userId,
            token_hash: this.hashToken(refreshToken),
            expira_en: expiresAt,
          },
        });

        return {
          accessToken: this.generateAccessToken(userId, role, sessionId),
          refreshToken,
        };
    }

    async validateAccessToken(accessToken: string): Promise<AuthUser> {
        const { sid, userId } = this.verifyToken(accessToken, this.jwtSecret, 'access');
        const session = await this.findActiveSession(sid, userId);

        return { userId, role: session.usuario.rol, sessionId: sid };
    }

    /** Rota el refresh token. Si llega uno ya usado, se revoca la sesión completa. */
    async rotateRefreshToken(refreshToken: string): Promise<TokenPair> {
        const { sid, userId } = this.verifyToken(refreshToken, this.jwtRefreshSecret, 'refresh');
        const session = await this.findActiveSession(sid, userId);
        const next = this.generateRefreshToken(userId, sid);

        // Comparar y reemplazar en una sola operación: dos refresh simultáneos no pueden ganar ambos
        const { count } = await this.prisma.sesion.updateMany({
          where: { id: sid, token_hash: this.hashToken(refreshToken), revocada_en: null },
          data: {
            token_hash: this.hashToken(next.refreshToken),
            expira_en: next.expiresAt,
          },
        });

        if (count === 0) {
          await this.revokeSession(sid);
          throw new UnauthorizedException('Refresh token reutilizado');
        }

        return {
          accessToken: this.generateAccessToken(userId, session.usuario.rol, sid),
          refreshToken: next.refreshToken,
        };
    }

    /** Logout: el access y el refresh de la sesión dejan de servir. */
    async revokeSession(sessionId: string): Promise<void> {
        await this.prisma.sesion.updateMany({
          where: { id: sessionId, revocada_en: null },
          data: { revocada_en: new Date() },
        });
    }

    /** Cierra todas las sesiones del usuario (ej. cambio de contraseña). */
    async revokeAllSessions(userId: number): Promise<void> {
        await this.prisma.sesion.updateMany({
          where: { usuario_id: userId, revocada_en: null },
          data: { revocada_en: new Date() },
        });
    }

    private generateRefreshToken(userId: number, sessionId: string) {
        const refreshToken = jwt.sign(
          { userId, sid: sessionId, type: 'refresh', jti: randomUUID() },
          this.jwtRefreshSecret,
          { expiresIn: this.refreshTokenTtl as jwt.SignOptions['expiresIn'] },
        );
        const { exp } = jwt.decode(refreshToken) as jwt.JwtPayload;

        return { refreshToken, expiresAt: new Date(Number(exp) * 1000) };
    }

    private verifyToken(token: string, secret: string, type: TokenPayload['type']): TokenPayload {
        let payload: TokenPayload;
        try {
          payload = jwt.verify(token, secret, { algorithms: ['HS256'] }) as TokenPayload;
        } catch {
          throw new UnauthorizedException('Token inválido o expirado');
        }
        if (payload.type !== type) {
          throw new UnauthorizedException('Token inválido o expirado');
        }
        return payload;
    }

    private async findActiveSession(sessionId: string, userId: number) {
        const session = await this.prisma.sesion.findFirst({
          where: {
            id: sessionId,
            usuario_id: userId,
            revocada_en: null,
            expira_en: { gt: new Date() },
            usuario: { activo: true },
          },
          select: { usuario: { select: { rol: true } } },
        });
        if (!session) {
          throw new UnauthorizedException('Sesión cerrada o expirada');
        }
        return session;
    }
}
