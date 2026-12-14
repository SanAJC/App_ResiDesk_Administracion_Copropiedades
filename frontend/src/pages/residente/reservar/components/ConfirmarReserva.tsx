import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { Zona } from "@/types/reserva";

type Props = {
  zona: Zona;
  detalle: string;
  onConfirmar: () => Promise<void>;
  onClose: () => void;
};

export function ConfirmarReserva({ zona, detalle, onConfirmar, onClose }: Props) {
  const [acepta, setAcepta] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");

  const confirmar = async () => {
    setEnviando(true);
    setError("");
    try {
      await onConfirmar();
    } catch (e) {
      setError((e as Error).message);
      setEnviando(false);
    }
  };

  return (
    <Modal title="Confirmar tu reserva" description={zona.nombre} open onClose={onClose}>
      <p>{detalle}</p>
      {zona.descripcion && <p className="text-sm text-muted-foreground">{zona.descripcion}</p>}
      <label className="flex items-start gap-3 text-sm">
        <Checkbox checked={acepta} onCheckedChange={(v) => setAcepta(v === true)} />
        Acepto las reglas de la zona.
      </label>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button disabled={!acepta || enviando} onClick={() => void confirmar()}>
        {enviando ? "Enviando…" : "Confirmar reserva"}
      </Button>
    </Modal>
  );
}
