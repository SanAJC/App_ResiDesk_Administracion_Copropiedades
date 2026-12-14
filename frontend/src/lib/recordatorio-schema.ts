import { z } from "zod";

const esEntero = (texto: string) => /^\d{1,9}$/.test(texto);

const mora = {
  desde: z.string().trim().refine(esEntero, "Número entero desde 0."),
  hasta: z
    .string()
    .trim()
    .refine((texto) => texto === "" || esEntero(texto), "Número entero, o déjalo vacío."),
};

const rangoValido = (v: { desde: string; hasta: string }) =>
  v.hasta === "" || Number(v.hasta) >= Number(v.desde);
const errorRango = { path: ["hasta"], message: "No puede ser menor que «desde»." };

export const reglaSchema = z
  .object({
    ...mora,
    nombre: z.string().trim().min(1, "Ingresa el nombre.").max(80, "Máximo 80 caracteres."),
    dia: z
      .string()
      .trim()
      .refine((t) => esEntero(t) && Number(t) >= 1 && Number(t) <= 28, "Un día entre 1 y 28."),
    hora: z.string().refine((t) => t >= "07:00" && t <= "19:00", "Entre 07:00 y 19:00."),
  })
  .refine(rangoValido, errorRango);

export const envioSchema = z
  .object({ ...mora, prefijo: z.string().trim().max(20, "Máximo 20 caracteres.") })
  .refine(rangoValido, errorRango);

export type ReglaForm = z.infer<typeof reglaSchema>;
export type EnvioForm = z.infer<typeof envioSchema>;
