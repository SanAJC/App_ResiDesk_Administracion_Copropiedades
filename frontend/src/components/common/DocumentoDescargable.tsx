import { useState } from "react";
import { ArrowDownToLine, FileText } from "lucide-react";
import { toast } from "sonner";
import { verDocumento } from "@/api/asambleas";
import { Button } from "@/components/ui/button";
import { guardarArchivo } from "@/lib/descargar";
import type { DocumentoAsamblea } from "@/types/asamblea";

export function DocumentoDescargable({
  asambleaId,
  documento,
}: {
  asambleaId: number;
  documento: DocumentoAsamblea;
}) {
  const [bajando, setBajando] = useState(false);

  const bajar = async () => {
    setBajando(true);
    try {
      guardarArchivo(documento.nombre, await verDocumento(asambleaId, documento.id));
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setBajando(false);
    }
  };

  return (
    <div className="flex flex-1 items-center gap-2 min-w-0">
      <FileText className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex-1 text-sm break-all">{documento.nombre}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Descargar ${documento.nombre}`}
        title="Descargar"
        disabled={bajando}
        onClick={bajar}
      >
        <ArrowDownToLine />
      </Button>
    </div>
  );
}
