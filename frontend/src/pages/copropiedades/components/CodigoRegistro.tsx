import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { cambiarCodigo } from "@/api/copropiedades";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import type { Copropiedad } from "@/types/copropiedad";

export function CodigoRegistro({ copropiedad }: { copropiedad: Copropiedad }) {
  const { guardar } = useCopropiedades();
  const [confirmando, setConfirmando] = useState(false);
  const [cambiando, setCambiando] = useState(false);

  const copiar = () => {
    navigator.clipboard
      .writeText(copropiedad.codigo_registro)
      .then(() => toast.success("Código copiado"))
      .catch(() => toast.error("No se pudo copiar. Selecciónalo a mano."));
  };

  const cambiar = async () => {
    setCambiando(true);
    try {
      guardar(await cambiarCodigo(copropiedad.id));
      toast.success("Código cambiado");
      setConfirmando(false);
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setCambiando(false);
    }
  };

  return (
    <div className="rounded-lg border border-border p-4">
      <p className="text-xs text-muted-foreground">Código de registro para residentes</p>
      <div className="mt-2 flex items-center justify-between gap-3">
        <strong className="font-mono text-2xl tracking-widest" data-testid="codigo">
          {copropiedad.codigo_registro}
        </strong>
        <Button variant="outline" size="sm" type="button" onClick={copiar}>
          <Copy />
          Copiar
        </Button>
      </div>
      {confirmando ? (
        <div className="mt-3 space-y-2">
          <p className="text-xs" role="alert">
            El código actual dejará de servir. Las cuentas ya creadas no cambian.
          </p>
          <div className="flex gap-2">
            <Button size="sm" type="button" disabled={cambiando} onClick={cambiar}>
              Confirmar cambio
            </Button>
            <Button size="sm" type="button" variant="ghost" onClick={() => setConfirmando(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <Button variant="link" size="sm" type="button" onClick={() => setConfirmando(true)}>
          <RefreshCw />
          Cambiar código
        </Button>
      )}
    </div>
  );
}
