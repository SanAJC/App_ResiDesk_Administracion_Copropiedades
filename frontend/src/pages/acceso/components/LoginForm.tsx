import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSesion } from "@/context/SesionContext";
import { loginSchema, type LoginForm as Valores } from "@/lib/residesk-registration";
import { Campo } from "./Campo";
import { PasswordField } from "./PasswordField";

export function LoginForm() {
  const { entrar } = useSesion();
  const [ayuda, setAyuda] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<Valores>({ resolver: zodResolver(loginSchema) });

  const enviar = handleSubmit(async (valores) => {
    try {
      await entrar(valores);
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  return (
    <form onSubmit={enviar} noValidate>
      <Campo label="Correo electrónico" error={errors.email?.message}>
        <Input
          {...register("email")}
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
        />
      </Campo>
      <PasswordField
        {...register("password")}
        label="Contraseña"
        error={errors.password?.message}
        autoComplete="current-password"
        placeholder="Tu contraseña"
      />
      <Button variant="link" type="button" className="auth-forgot" onClick={() => setAyuda(!ayuda)}>
        ¿Olvidaste tu contraseña?
      </Button>
      {ayuda && (
        <p className="auth-feedback mb-3" role="status">
          Comunícate con la administración de tu conjunto para recuperar el acceso.
        </p>
      )}
      <Button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Entrando…" : "Iniciar sesión"}
        <ArrowUpRight />
      </Button>
      {errors.root && (
        <p className="auth-feedback text-destructive" role="alert">
          {errors.root.message}
        </p>
      )}
    </form>
  );
}
