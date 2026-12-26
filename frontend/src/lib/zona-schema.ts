import { z } from "zod";

const entero = (minimo: number, maximo: number, mensaje: string) =>
  z.string().refine((texto) => {
    const valor = Number(texto);
    return /^\d+$/.test(texto.trim()) && valor >= minimo && valor <= maximo;
  }, mensaje);

const opcional = (maximo: number, mensaje: string) =>
  z.union([z.literal(""), entero(1, maximo, mensaje)]);

const pesos = z
  .string()
  .refine(
    (texto) => /^\d+([.,]\d{1,2})?$/.test(texto.trim()) && Number(texto.replace(",", ".")) < 1e10,
    "Escribe el valor sin puntos de miles (0 si no aplica).",
  );

export const zonaSchema = z.object({
  nombre: z.string().trim().min(1, "Ingresa el nombre.").max(80, "Máximo 80 caracteres."),
  descripcion: z.string().trim().max(2000, "Máximo 2000 caracteres."),
  capacidad: opcional(2147483647, "Número entero desde 1."),
  anticipacion_min_horas: entero(0, 8760, "Entre 0 y 8760 horas."),
  max_reservas_mes: opcional(2147483647, "Número entero desde 1."),
  valor_reserva: pesos,
  valor_deposito: pesos,
  requiere_aprobacion: z.boolean(),
  bloquea_morosos: z.boolean(),
  activa: z.boolean(),
});

export type ZonaForm = z.infer<typeof zonaSchema>;
