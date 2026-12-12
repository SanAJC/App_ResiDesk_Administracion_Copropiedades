import { z } from "zod";

const email = z.string().trim().email("Ingresa un correo válido.").max(255);
const password = z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(128);

export const accessPreviewSchema = z.object({
  email,
  password: z.string().min(1, "Ingresa tu contraseña.").max(128),
});
export const recoveryPreviewSchema = z.object({ email });
export const registrationPreviewSchema = z
  .object({
    name: z.string().trim().min(1, "Ingresa tu nombre completo.").max(100),
    email,
    communityCode: z
      .string()
      .trim()
      .min(1, "Ingresa el código que te entregó tu administradora.")
      .max(64, "El código es demasiado largo."),
    password,
    confirmPassword: z.string().max(128),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });
