import { z } from "zod";

// Los mismos límites que los DTO del backend
const email = z.string().trim().email("Ingresa un correo válido.").max(120);

const requerido = (mensaje: string, maximo: number) =>
  z.string().trim().min(1, mensaje).max(maximo, `Máximo ${maximo} caracteres.`);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Ingresa tu contraseña.").max(72),
});

export const registroSchema = z
  .object({
    tipo_documento_id: z.string().min(1, "Elige el tipo de documento."),
    numero_documento: requerido("Ingresa tu documento.", 20),
    nombres: requerido("Ingresa tus nombres.", 80),
    apellidos: requerido("Ingresa tus apellidos.", 80),
    telefono: z.string().trim().max(20, "Máximo 20 caracteres."),
    email,
    codigo_copropiedad: requerido("Ingresa el código que te entregó tu administradora.", 20),
    password: z
      .string()
      .min(5, "La contraseña debe tener al menos 5 caracteres.")
      .max(72, "Máximo 72 caracteres."),
    confirmPassword: z.string(),
    autoriza_datos: z
      .boolean()
      .refine((valor) => valor, "Debes autorizar el tratamiento de tus datos para crear la cuenta."),
  })
  .refine((valores) => valores.password === valores.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type LoginForm = z.infer<typeof loginSchema>;
export type RegistroForm = z.infer<typeof registroSchema>;
