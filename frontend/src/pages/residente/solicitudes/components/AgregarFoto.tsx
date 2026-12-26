import { useState } from "react";
import { toast } from "sonner";
import { subirAdjunto } from "@/api/solicitudes";
import { Field } from "@/components/common/Field";
import { Input } from "@/components/ui/input";
import { fotoValida, MAX_FOTOS, TIPOS_FOTO } from "@/lib/solicitud";

export function AgregarFoto({
  solicitudId,
  onSubida,
}: {
  solicitudId: number;
  onSubida: () => void;
}) {
  const [subiendo, setSubiendo] = useState(false);

  const subir = async (foto: File | undefined) => {
    if (!foto) return;
    if (!fotoValida(foto)) {
      toast.error("La foto debe ser PNG, JPG o WEBP de máximo 3 MB.");
      return;
    }
    setSubiendo(true);
    try {
      await subirAdjunto(solicitudId, foto);
      toast.success("Foto agregada");
      onSubida();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <Field label={subiendo ? "Subiendo…" : `Agregar foto (máximo ${MAX_FOTOS} en total)`}>
      <Input
        type="file"
        accept={TIPOS_FOTO.join(",")}
        disabled={subiendo}
        onChange={(e) => {
          void subir(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </Field>
  );
}
