import { useState } from "react";
import { toast } from "sonner";
import { actualizarCopropiedad, subirLogo } from "@/api/copropiedades";
import { Modal } from "@/components/common/Modal";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import type { Copropiedad, CopropiedadDatos } from "@/types/copropiedad";
import { CampoLogo } from "./CampoLogo";
import { CodigoRegistro } from "./CodigoRegistro";
import { CopropiedadFormulario } from "./CopropiedadFormulario";
import { PersonasTab } from "./personas/PersonasTab";
import { UnidadesTab } from "./unidades/UnidadesTab";

const PESTANAS = ["Información", "Unidades", "Personas", "Accesos"];

export function DetalleCopropiedadModal({
  copropiedad,
  onClose,
}: {
  copropiedad: Copropiedad;
  onClose: () => void;
}) {
  const { guardar } = useCopropiedades();
  const [pestana, setPestana] = useState("Información");
  const [logo, setLogo] = useState<File | null>(null);

  const actualizar = async (datos: CopropiedadDatos) => {
    guardar(await actualizarCopropiedad(copropiedad.id, datos));
    if (logo) {
      guardar(await subirLogo(copropiedad.id, logo));
      setLogo(null);
    }
    toast.success("Cambios guardados");
  };

  return (
    <Modal
      title={copropiedad.nombre}
      description={`${copropiedad.numero_unidades} unidades · ${copropiedad.ciudad.nombre}`}
      open
      onClose={onClose}
      className="sm:max-w-2xl"
    >
      <div className="tabs-row">
        {PESTANAS.map((t) => (
          <Button
            variant="ghost"
            key={t}
            className={pestana === t ? "tab-active" : ""}
            onClick={() => setPestana(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      {pestana === "Información" ? (
        <div className="space-y-4">
          <CodigoRegistro copropiedad={copropiedad} />
          <CopropiedadFormulario
            inicial={copropiedad}
            accion="Guardar cambios"
            onGuardar={actualizar}
          >
            <CampoLogo onElegir={setLogo} />
          </CopropiedadFormulario>
        </div>
      ) : null}
      {pestana === "Unidades" && <UnidadesTab copropiedad={copropiedad} />}
      {pestana === "Personas" && <PersonasTab />}
      {pestana === "Accesos" && <p className="empty-state">Accesos: todavía sin conectar.</p>}
    </Modal>
  );
}
