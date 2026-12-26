import { useState } from "react";
import { toast } from "sonner";
import { borrarDocumento, subirDocumento } from "@/api/asambleas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { DocumentoDescargable } from "@/components/common/DocumentoDescargable";
import { Field } from "@/components/common/Field";
import { Input } from "@/components/ui/input";
import type { DetalleAsamblea } from "@/types/asamblea";

const EXTENSIONES = [".pdf", ".docx", ".xlsx", ".png", ".jpg", ".jpeg"];
const MAX_DOCUMENTOS = 15;

export function DocumentosAsamblea({
  asamblea,
  onCambio,
}: {
  asamblea: DetalleAsamblea;
  onCambio: () => void;
}) {
  const [subiendo, setSubiendo] = useState(false);
  const { id, copropiedad_id: copropiedadId, documento_asamblea: documentos } = asamblea;

  const subir = async (archivo: File | undefined) => {
    if (!archivo) return;
    const nombre = archivo.name.toLowerCase();
    if (!EXTENSIONES.some((e) => nombre.endsWith(e)) || archivo.size > 10 * 1024 * 1024) {
      toast.error("Sube un PDF, Word, Excel o imagen de máximo 10 MB.");
      return;
    }
    setSubiendo(true);
    try {
      await subirDocumento(copropiedadId, id, archivo);
      toast.success("Documento agregado");
      onCambio();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <section className="border-t pt-3">
      <h3 className="text-sm font-medium mb-2">Documentos</h3>
      {!documentos.length && <p className="text-xs text-muted-foreground mb-2">Sin documentos.</p>}
      {documentos.map((d) => (
        <div className="flex items-center gap-1" key={d.id}>
          <DocumentoDescargable asambleaId={id} documento={d} />
          <BotonConfirmar
            texto="Quitar"
            onConfirmar={async () => {
              await borrarDocumento(copropiedadId, id, d.id);
              toast.success("Documento quitado");
              onCambio();
            }}
          />
        </div>
      ))}
      {documentos.length < MAX_DOCUMENTOS && (
        <Field label={subiendo ? "Subiendo…" : "Agregar documento (máximo 10 MB)"}>
          <Input
            type="file"
            accept={EXTENSIONES.join(",")}
            disabled={subiendo}
            onChange={(e) => {
              void subir(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </Field>
      )}
    </section>
  );
}
