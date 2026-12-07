import { Reflector } from '@nestjs/core';
import type { Rol } from '../../../generated/prisma/enums.js';

/**
 * Roles que pueden usar un controlador o una ruta. Sin el decorador, basta con estar autenticado.
 * Ejemplo: @Roles([Rol.ADMINISTRADOR, Rol.AUXILIAR])
 */
export const Roles = Reflector.createDecorator<Rol[]>();
