import { z } from "zod";

const requerido = (mensaje: string, maximo: number) =>
  z.string().trim().min(1, mensaje).max(maximo, `Máximo ${maximo} caracteres.`);

export const personaSchema = z.object({
  tipo_documento_id: z.string().min(1, "Elige el tipo de documento."),
  numero_documento: z.string().trim().max(20, "Máximo 20 caracteres."),
  nombres: requerido("Ingresa los nombres.", 80),
  // Una empresa no lleva apellidos
  apellidos: z.string().trim().max(80, "Máximo 80 caracteres."),
  correo: z.union([z.literal(""), z.string().trim().email("Ingresa un correo válido.").max(120)]),
  telefono: z.string().trim().max(20, "Máximo 20 caracteres."),
});

export type PersonaForm = z.infer<typeof personaSchema>;
