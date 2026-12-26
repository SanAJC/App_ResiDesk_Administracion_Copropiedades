import { z } from "zod";

export const puntosDe = (texto: string) =>
  texto
    .split("\n")
    .map((punto) => punto.trim())
    .filter(Boolean);

/** `original` es la fecha guardada: si no cambia, no se exige que sea futura. */
export const asambleaSchema = (ahora: () => string, original: string) =>
  z
    .object({
      tipo: z.enum(["1", "2"]),
      modalidad: z.enum(["1", "2", "3"]),
      fecha_hora: z.string().min(1, "Elige la fecha y la hora."),
      lugar: z.string().trim().max(150, "Máximo 150 caracteres."),
      enlace_virtual: z.string().trim().max(500, "Máximo 500 caracteres."),
      orden_dia: z
        .string()
        .refine((texto) => puntosDe(texto).length <= 50, "Máximo 50 puntos.")
        .refine(
          (texto) => puntosDe(texto).every((punto) => punto.length <= 300),
          "Cada punto admite máximo 300 caracteres.",
        ),
    })
    .superRefine((v, contexto) => {
      const falta = (path: string, message: string) =>
        contexto.addIssue({ code: "custom", path: [path], message });
      if (v.modalidad !== "2" && !v.lugar) falta("lugar", "Ingresa el lugar.");
      if (v.modalidad !== "1" && !v.enlace_virtual) falta("enlace_virtual", "Ingresa el enlace.");
      if (v.fecha_hora && v.fecha_hora !== original && v.fecha_hora <= ahora())
        falta("fecha_hora", "La fecha debe ser futura.");
    });

export type AsambleaForm = z.infer<ReturnType<typeof asambleaSchema>>;
