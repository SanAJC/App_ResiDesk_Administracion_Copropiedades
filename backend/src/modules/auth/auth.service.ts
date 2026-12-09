import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { LoginDto } from './dto/login.js';
import type { Registro } from './pipes/register.pipe.js';
import * as bcrypt from 'bcryptjs';
import { JwtService } from './utils/jwt_generated.js';
import { hashPassword } from './utils/hash_password.js';
import { Rol } from './../../generated/prisma/enums.js';

@Injectable()
export class AuthService {

  constructor(
      private readonly prisma: PrismaService,
      private readonly jwtService: JwtService,
  ) {}


  async register( data : Registro){

    const handlePassword = await hashPassword(data.password)

    const user = await this.prisma.usuario.create({
      data: {
        correo_login: data.email.toLowerCase(),
        password_hash: handlePassword,
        rol: Rol.RESIDENTE,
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

    return {
      user: {
        id: user.id,
        email: user.correo_login,
        nombre: user.persona ? `${user.persona.nombres} ${user.persona.apellidos}` : null,
        rol: user.rol,
      },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    return this.jwtService.rotateRefreshToken(refreshToken);
  }

  /** sessionId lo entrega validateAccessToken (middleware), nunca el cuerpo de la petición. */
  async logout(sessionId: string) {
    await this.jwtService.revokeSession(sessionId);
  }
}
