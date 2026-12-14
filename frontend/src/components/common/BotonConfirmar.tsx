import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Acción que pide un segundo clic y muestra el error del backend si falla. */
export function BotonConfirmar({
  texto,
  confirmacion = `Confirmar: ${texto.toLowerCase()}`,
  onConfirmar,
}: {
  texto: string;
  confirmacion?: string;
  onConfirmar: () => Promise<void>;
}) {
  const [confirmando, setConfirmando] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const confirmar = async () => {
    setOcupado(true);
    try {
      await onConfirmar();
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setOcupado(false);
      setConfirmando(false);
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={confirmando ? "destructive" : "ghost"}
      disabled={ocupado}
      onClick={confirmando ? confirmar : () => setConfirmando(true)}
      onBlur={() => setConfirmando(false)}
    >
      {confirmando ? confirmacion : texto}
    </Button>
  );
}
