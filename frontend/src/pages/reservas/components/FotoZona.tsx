import { useState } from "react";
import { toast } from "sonner";
import { subirFoto } from "@/api/zonas";
import { Field } from "@/components/common/Field";
import { Input } from "@/components/ui/input";
import type { Zona } from "@/types/reserva";

const TIPOS = ["image/png", "image/jpeg", "image/webp"];

export function FotoZona({ zona, onCambio }: { zona: Zona; onCambio: (zona: Zona) => void }) {
  const [subiendo, setSubiendo] = useState(false);

  const subir = async (foto: File | undefined) => {
    if (!foto) return;
    if (!TIPOS.includes(foto.type) || foto.size > 3 * 1024 * 1024) {
      toast.error("La foto debe ser PNG, JPG o WEBP de máximo 3 MB.");
      return;
    }
    setSubiendo(true);
    try {
      onCambio(await subirFoto(zona, foto));
      toast.success("Foto actualizada");
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <div>
      {zona.foto_url && (
        <img src={zona.foto_url} alt="" className="h-36 w-full rounded object-cover mb-3" />
      )}
      <Field label={subiendo ? "Subiendo…" : "Foto (PNG, JPG o WEBP, máximo 3 MB)"}>
        <Input
          type="file"
          accept={TIPOS.join(",")}
          disabled={subiendo}
          onChange={(e) => {
            void subir(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </Field>
    </div>
  );
}
