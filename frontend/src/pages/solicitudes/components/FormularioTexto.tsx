import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  etiqueta: string;
  boton: string;
  maximo: number;
  onEnviar: (texto: string) => Promise<void>;
};

export function FormularioTexto({ etiqueta, boton, maximo, onEnviar }: Props) {
  const schema = z.object({
    texto: z
      .string()
      .trim()
      .min(1, "Escribe el texto.")
      .max(maximo, `Máximo ${maximo} caracteres.`),
  });
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { texto: "" },
  });

  const enviar = handleSubmit(async ({ texto }) => {
    try {
      await onEnviar(texto);
      reset();
    } catch (error) {
      setError("texto", { message: (error as Error).message });
    }
  });

  return (
    <form onSubmit={enviar} noValidate>
      <Field label={etiqueta}>
        <Textarea rows={3} {...register("texto")} />
        {errors.texto && <small className="text-destructive">{errors.texto.message}</small>}
      </Field>
      <Button type="submit" size="sm" disabled={isSubmitting}>
        {isSubmitting ? "Guardando…" : boton}
      </Button>
    </form>
  );
}
