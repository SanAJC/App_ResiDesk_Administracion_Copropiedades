import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSesion } from "@/context/SesionContext";
import { registroSchema, type RegistroForm } from "@/lib/residesk-registration";
import { Campo } from "./Campo";
import { AutorizacionDatos } from "./AutorizacionDatos";
import { DocumentTypeSelect } from "./DocumentTypeSelect";
import { PasswordField } from "./PasswordField";

const DOS_COLUMNAS = "grid gap-x-3 sm:grid-cols-2";

export function RegisterForm() {
  const { registrar } = useSesion();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistroForm>({
    resolver: zodResolver(registroSchema),
    defaultValues: { tipo_documento_id: "", telefono: "", autoriza_datos: false },
  });

  const enviar = handleSubmit(async ({ confirmPassword, telefono, ...valores }) => {
    try {
      await registrar({
        ...valores,
        tipo_documento_id: Number(valores.tipo_documento_id),
        telefono: telefono || undefined,
      });
    } catch (error) {
      setError("root", { message: (error as Error).message });
    }
  });

  return (
    <form onSubmit={enviar} noValidate>
      <Campo label="Código de copropiedad" error={errors.codigo_copropiedad?.message}>
        <Input
          {...register("codigo_copropiedad")}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Te lo entrega tu administradora"
        />
      </Campo>
      <div className={DOS_COLUMNAS}>
        <DocumentTypeSelect
          {...register("tipo_documento_id")}
          error={errors.tipo_documento_id?.message}
        />
        <Campo label="Número de documento" error={errors.numero_documento?.message}>
          <Input {...register("numero_documento")} maxLength={20} />
        </Campo>
        <Campo label="Nombres" error={errors.nombres?.message}>
          <Input {...register("nombres")} maxLength={80} autoComplete="given-name" />
        </Campo>
        <Campo label="Apellidos" error={errors.apellidos?.message}>
          <Input {...register("apellidos")} maxLength={80} autoComplete="family-name" />
        </Campo>
      </div>
      <Campo label="Teléfono (opcional)" error={errors.telefono?.message}>
        <Input {...register("telefono")} type="tel" maxLength={20} autoComplete="tel" />
      </Campo>
      <Campo label="Correo electrónico" error={errors.email?.message}>
        <Input
          {...register("email")}
          type="email"
          maxLength={120}
          autoComplete="email"
          placeholder="nombre@correo.com"
        />
      </Campo>
      <div className={DOS_COLUMNAS}>
        <PasswordField
          {...register("password")}
          label="Contraseña"
          error={errors.password?.message}
          autoComplete="new-password"
          placeholder="Mínimo 5"
        />
        <PasswordField
          {...register("confirmPassword")}
          label="Confirmar contraseña"
          error={errors.confirmPassword?.message}
          autoComplete="new-password"
          placeholder="Repítela"
        />
      </div>
      <AutorizacionDatos {...register("autoriza_datos")} error={errors.autoriza_datos?.message} />
      <Button type="submit" className="auth-submit" disabled={isSubmitting}>
        {isSubmitting ? "Creando cuenta…" : "Crear cuenta"}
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
