import { useState } from "react";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import type { ResultadoEnvio } from "@/types/recordatorio";
import { EnvioFormulario } from "./EnvioFormulario";

type Props = {
  copropiedadId: number;
  onClose: () => void;
  onEnviado: () => void;
};

export function EnvioManualModal({ copropiedadId, onClose, onEnviado }: Props) {
  const [resultado, setResultado] = useState<ResultadoEnvio | null>(null);

  return (
    <Modal
      title="Envío manual"
      description="Recordatorio de pago por correo"
      open
      onClose={onClose}
      className="sm:max-w-xl"
    >
      {!resultado ? (
        <EnvioFormulario
          copropiedadId={copropiedadId}
          onEnviado={(r) => {
            setResultado(r);
            onEnviado();
          }}
        />
      ) : (
        <>
          <p className="text-sm">
            <strong>{resultado.destinatarios}</strong>{" "}
            {resultado.destinatarios === 1 ? "correo quedó" : "correos quedaron"} en cola. Se envía
            en los próximos minutos, o el siguiente día y hora permitidos.
          </p>
          {!!resultado.sin_correo.length && (
            <p className="notice">Propietario sin correo en: {resultado.sin_correo.join(", ")}.</p>
          )}
          {!!resultado.sin_propietario.length && (
            <p className="notice">
              Sin propietario principal en: {resultado.sin_propietario.join(", ")}.
            </p>
          )}
          <Button onClick={onClose}>Listo</Button>
        </>
      )}
    </Modal>
  );
}
