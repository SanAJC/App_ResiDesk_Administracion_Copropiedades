import { z } from "zod";

const requerido = (mensaje: string, maximo: number) =>
  z.string().trim().min(1, mensaje).max(maximo, `Máximo ${maximo} caracteres.`);

// Los mismos límites y formato de NIT que el backend
export const copropiedadSchema = z.object({
  nombre: requerido("Ingresa el nombre.", 120),
  nit: requerido("Ingresa el NIT.", 25).refine(
    (nit) => /^\d{5,12}-\d$/.test(nit.replace(/[.\s]/g, "")),
    "El NIT debe incluir el dígito de verificación (900123456-7).",
  ),
  direccion: requerido("Ingresa la dirección.", 150),
  ciudad_id: z.string().min(1, "Elige la ciudad."),
  telefono: z.string().trim().max(20, "Máximo 20 caracteres."),
  correo: z.union([z.literal(""), z.string().trim().email("Ingresa un correo válido.").max(120)]),
  activa: z.boolean(),
});

export type CopropiedadForm = z.infer<typeof copropiedadSchema>;
