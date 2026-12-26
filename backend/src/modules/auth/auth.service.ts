import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { LoginDto } from './dto/login.js';
import type { Registro } from './pipes/register.pipe.js';
import * as bcrypt from 'bcryptjs';
import { JwtService } from './utils/jwt_generated.js';
import { hashPassword } from './utils/hash_password.js';
import { Rol } from './../../generated/prisma/enums.js';
import { VERSION_POLITICA } from './utils/politica.js';

@Injectable()
export class AuthService {

  constructor(
      private readonly prisma: PrismaService,
      private readonly jwtService: JwtService,
  ) {}


  async register( data : Registro){

    const handlePassword = await hashPassword(data.password)

    const user = await this.prisma.$transaction(async (tx) => {
      // La persona cargada sin documento lo deja al activar su cuenta
      if (data.completar_documento) {
        await tx.persona.update({
          where: { id: data.persona_id },
          data: {
            tipo_documento_id: data.tipo_documento_id,
            numero_documento: data.numero_documento,
          },
        });
      }

      const usuario = await tx.usuario.create({
        data: {
          correo_login: data.email.toLowerCase(),
          password_hash: handlePassword,
          rol: Rol.RESIDENTE,
          usuario_copropiedad: { create: { copropiedad_id: data.copropiedad_id } },
          // Si la persona ya existe se enlaza, sin cambiar sus datos
          persona: data.persona_id
            ? { connect: { id: data.persona_id } }
            : {
                create: {
                  tipo_documento_id: data.tipo_documento_id,
                  numero_documento: data.numero_documento,
                  nombres: data.nombres,
                  apellidos: data.apellidos,
                  correo: data.email,
                  telefono: data.telefono,
                },
              },
        },
        omit: { password_hash: true }, // no devolver el hash al cliente
      });

      // Queda constancia de lo que aceptó la persona (Ley 1581 de 2012)
      await tx.autorizacion_datos.create({
        data: {
          persona_id: usuario.persona_id!,
          version_politica: VERSION_POLITICA,
          medio: 'web',
          aceptada: true,
        },
      });
      return usuario;
    });

    return { user }
  }

  async login(data: LoginDto) {
    const user = await this.prisma.usuario.findUnique({
      where: { correo_login: data.email.toLowerCase(), activo: true },
      include: { persona: { select: { nombres: true, apellidos: true } } },
    });

    if (!user || !(await bcrypt.compare(data.password, user.password_hash))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    await this.prisma.usuario.update({
      where: { id: user.id },
      data: { ultimo_acceso: new Date() },
    });

    const tokens = await this.jwtService.createSession(user.id, user.rol);

    return { user: this.datosUsuario(user), ...tokens };
  }

  /** Quién tiene la sesión: el front no puede leer las cookies. */
  async perfil(userId: number) {
    const user = await this.prisma.usuario.findUnique({
      where: { id: userId, activo: true },
      select: {
        id: true,
        correo_login: true,
        rol: true,
        persona: { select: { nombres: true, apellidos: true } },
      },
    });
    if (!user) {
      throw new UnauthorizedException('Sesión cerrada o expirada');
    }
    return { user: this.datosUsuario(user) };
  }

  async refresh(refreshToken: string) {
    return this.jwtService.rotateRefreshToken(refreshToken);
  }

  private datosUsuario(user: {
    id: number;
    correo_login: string;
    rol: Rol;
    persona: { nombres: string; apellidos: string } | null;
  }) {
    return {
      id: user.id,
      email: user.correo_login,
      nombre: user.persona ? `${user.persona.nombres} ${user.persona.apellidos}` : null,
      rol: user.rol,
    };
  }

  /** sessionId lo entrega validateAccessToken (middleware), nunca el cuerpo de la petición. */
  async logout(sessionId: string) {
    await this.jwtService.revokeSession(sessionId);
  }
}
