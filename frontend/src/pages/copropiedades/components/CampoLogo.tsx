import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/common/Field";
import { errorDeLogo } from "@/lib/logo";

export function CampoLogo({ onElegir }: { onElegir: (archivo: File | null) => void }) {
  return (
    <Field label="Logo (PNG, JPG o WEBP, máximo 2 MB)">
      <Input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={(e) => {
          const archivo = e.target.files?.[0] ?? null;
          const error = archivo && errorDeLogo(archivo);
          if (error) {
            toast.error(error);
            e.target.value = "";
          }
          onElegir(error ? null : archivo);
        }}
      />
    </Field>
  );
}
