import { useState } from "react";
import { toast } from "sonner";
import { listarTiposVinculo } from "@/api/catalogos";
import { vincular } from "@/api/vinculos";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import type { Unidad } from "@/types/unidad";

type Props = {
  copropiedadId: number;
  personaId: number;
  unidades: Unidad[];
  onListo: (unidadId: number) => void;
  onCancelar: () => void;
};

export function AsignarUnidad({ copropiedadId, personaId, unidades, onListo, onCancelar }: Props) {
  const tipos = useConsulta(listarTiposVinculo);
  const [unidad, setUnidad] = useState("");
  const [tipo, setTipo] = useState("");
  const [principal, setPrincipal] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const asignar = async () => {
    setOcupado(true);
    try {
      await vincular(copropiedadId, Number(unidad), {
        persona_id: personaId,
        tipo_vinculo_id: Number(tipo),
        es_principal: principal,
      });
      toast.success("Residente asignado");
      onListo(Number(unidad));
    } catch (error) {
      toast.error((error as Error).message);
      setOcupado(false);
    }
  };

  return (
    <div className="form-grid mt-2">
      <Field label="Unidad">
        <select className="form-select" value={unidad} onChange={(e) => setUnidad(e.target.value)}>
          <option value="">Elige una</option>
          {unidades.map((u) => (
            <option key={u.id} value={u.id}>
              {u.codigo} · {u.tipo_unidad.nombre}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Relación con la unidad">
        <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="">{tipos.datos ? "Elige una" : "Cargando…"}</option>
          {tipos.datos?.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nombre}
            </option>
          ))}
        </select>
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={principal}
          onChange={(e) => setPrincipal(e.target.checked)}
        />
        Es el contacto principal
      </label>
      <div className="flex gap-2">
        <Button size="sm" disabled={!unidad || !tipo || ocupado} onClick={asignar}>
          Asignar
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancelar}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
