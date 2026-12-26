import { z } from "zod";

// Admite coma decimal, como se escribe en Colombia
export const aNumero = (texto: string) => Number(texto.trim().replace(",", "."));

const decimal = (decimales: number, maximo: number, mensaje: string) =>
  z.string().refine((texto) => {
    const valor = aNumero(texto);
    const formato = new RegExp(`^\\d+([.,]\\d{1,${decimales}})?$`);
    return formato.test(texto.trim()) && valor > 0 && valor <= maximo;
  }, mensaje);

export const unidadSchema = z.object({
  codigo: z.string().trim().min(1, "Ingresa el código.").max(20, "Máximo 20 caracteres."),
  tipo_unidad_id: z.string().min(1, "Elige el tipo."),
  coeficiente: decimal(4, 100, "Entre 0 y 100, con máximo 4 decimales."),
  area_m2: z.union([z.literal(""), decimal(2, 999999.99, "Área no válida (máximo 2 decimales).")]),
});

export type UnidadForm = z.infer<typeof unidadSchema>;
