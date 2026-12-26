import { Reflector } from '@nestjs/core';

// Marca las rutas cuya ejecución se quiere dejar en el log
export const Accion = Reflector.createDecorator<string>();
