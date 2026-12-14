import { useState } from "react";
import { toast } from "sonner";
import { actualizarZona, borrarZona, crearZona } from "@/api/zonas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import type { Zona, ZonaDatos } from "@/types/reserva";
import { BloqueosZona } from "./BloqueosZona";
import { FotoZona } from "./FotoZona";
import { HorariosZona } from "./HorariosZona";
import { ZonaFormulario } from "./ZonaFormulario";

const PESTANAS = ["Reglas", "Horarios", "Bloqueos"];

type Props = {
  copropiedadId: number;
  // Sin zona, el modal crea una nueva
  zona: Zona | null;
  onCambio: (zona: Zona) => void;
  onBorrada: () => void;
  onClose: () => void;
};

export function ZonaModal({ copropiedadId, zona, onCambio, onBorrada, onClose }: Props) {
  const [pestana, setPestana] = useState("Reglas");

  const guardar = async (datos: ZonaDatos) => {
    if (zona) {
      onCambio(await actualizarZona(zona, datos));
      toast.success("Zona guardada");
    } else {
      onCambio(await crearZona(copropiedadId, datos));
      setPestana("Horarios");
      toast.success("Zona creada: agrega sus horarios");
    }
  };

  return (
    <Modal title={zona?.nombre ?? "Nueva zona"} description="Zona común" open onClose={onClose}>
      {zona && (
        <div className="tabs-row">
          {PESTANAS.map((p) => (
            <Button
              key={p}
              variant="ghost"
              className={p === pestana ? "tab-active" : ""}
              onClick={() => setPestana(p)}
            >
              {p}
            </Button>
          ))}
        </div>
      )}
      {pestana === "Reglas" && (
        <>
          {zona && <FotoZona zona={zona} onCambio={onCambio} />}
          <ZonaFormulario {...(zona ? { inicial: zona } : {})} onGuardar={guardar} />
          {zona && (
            <BotonConfirmar
              texto="Borrar zona"
              onConfirmar={async () => {
                await borrarZona(zona);
                toast.success("Zona borrada");
                onBorrada();
              }}
            />
          )}
        </>
      )}
      {zona && pestana === "Horarios" && <HorariosZona zona={zona} onCambio={onCambio} />}
      {zona && pestana === "Bloqueos" && <BloqueosZona zona={zona} />}
    </Modal>
  );
}
