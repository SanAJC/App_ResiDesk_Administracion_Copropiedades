import { z } from "zod";

export const solicitudSchema = z.object({
  unidad_id: z.string().min(1, "Elige la unidad."),
  categoria_solicitud_id: z.string().min(1, "Elige la categoría."),
  asunto: z.string().trim().min(1, "Ingresa el asunto.").max(150, "Máximo 150 caracteres."),
  descripcion: z
    .string()
    .trim()
    .min(1, "Cuéntanos qué ocurrió.")
    .max(5000, "Máximo 5000 caracteres."),
});

export type SolicitudForm = z.infer<typeof solicitudSchema>;
