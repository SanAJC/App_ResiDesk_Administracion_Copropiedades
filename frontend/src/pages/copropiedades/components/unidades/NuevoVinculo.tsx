import { useState } from "react";
import { toast } from "sonner";
import { listarTiposVinculo } from "@/api/catalogos";
import { crearPersona } from "@/api/personas";
import { vincular } from "@/api/vinculos";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { BuscadorPersonas } from "../personas/BuscadorPersonas";
import { PersonaFormulario } from "../personas/PersonaFormulario";

type Props = {
  copropiedadId: number;
  unidadId: number;
  onListo: () => void;
  onCancelar: () => void;
};

export function NuevoVinculo({ copropiedadId, unidadId, onListo, onCancelar }: Props) {
  const tipos = useConsulta(listarTiposVinculo);
  const [tipo, setTipo] = useState("");
  const [principal, setPrincipal] = useState(false);
  const [nueva, setNueva] = useState(false);

  const agregar = async (personaId: number) => {
    await vincular(copropiedadId, unidadId, {
      persona_id: personaId,
      tipo_vinculo_id: Number(tipo),
      es_principal: principal,
    });
    toast.success("Persona vinculada");
    onListo();
  };

  return (
    <div className="space-y-3 rounded-lg border border-border p-3">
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
      {!tipo ? (
        <p className="text-xs text-muted-foreground">Elige la relación para buscar a la persona.</p>
      ) : nueva ? (
        <PersonaFormulario
          accion="Crear y vincular"
          onCancelar={() => setNueva(false)}
          onGuardar={async (datos) => {
            const persona = await crearPersona(datos);
            await agregar(persona.id);
          }}
        />
      ) : (
        <>
          <Button size="sm" variant="outline" onClick={() => setNueva(true)}>
            Crear persona nueva
          </Button>
          <BuscadorPersonas
            acciones={(persona) => (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  agregar(persona.id).catch((e: Error) => toast.error(e.message));
                }}
              >
                Vincular
              </Button>
            )}
          />
        </>
      )}
      <Button size="sm" variant="ghost" onClick={onCancelar}>
        Cerrar
      </Button>
    </div>
  );
}
