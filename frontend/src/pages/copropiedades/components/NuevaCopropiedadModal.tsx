import { useState } from "react";
import { toast } from "sonner";
import { crearCopropiedad, subirLogo } from "@/api/copropiedades";
import { Modal } from "@/components/common/Modal";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import type { CopropiedadDatos } from "@/types/copropiedad";
import { CampoLogo } from "./CampoLogo";
import { CopropiedadFormulario } from "./CopropiedadFormulario";

type Props = { open: boolean; onClose: () => void; onCreada: (id: number) => void };

export function NuevaCopropiedadModal({ open, onClose, onCreada }: Props) {
  const { guardar } = useCopropiedades();
  const [logo, setLogo] = useState<File | null>(null);

  const crear = async (datos: CopropiedadDatos) => {
    let creada = await crearCopropiedad(datos);
    if (logo) {
      // La copropiedad ya existe: si falla el logo no se repite la creación
      try {
        creada = await subirLogo(creada.id, logo);
      } catch (error) {
        toast.error(`No se pudo subir el logo: ${(error as Error).message}`);
      }
    }
    guardar(creada);
    setLogo(null);
    toast.success("Copropiedad creada");
    onCreada(creada.id);
  };

  return (
    <Modal
      title="Nueva copropiedad"
      description="Se genera un código para que los residentes se registren."
      open={open}
      onClose={onClose}
    >
      <CopropiedadFormulario accion="Crear copropiedad" onGuardar={crear}>
        <CampoLogo onElegir={setLogo} />
      </CopropiedadFormulario>
    </Modal>
  );
}
