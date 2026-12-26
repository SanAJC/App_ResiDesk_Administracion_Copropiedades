import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { actualizarPersona, borrarPersona, crearPersona } from "@/api/personas";
import { Button } from "@/components/ui/button";
import type { Persona, PersonaDatos } from "@/types/persona";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { BuscadorPersonas } from "./BuscadorPersonas";
import { PersonaFormulario } from "./PersonaFormulario";

export function PersonasTab() {
  // null: cerrado · "nueva" o la persona que se edita
  const [editando, setEditando] = useState<Persona | "nueva" | null>(null);
  // Al cambiar, el buscador se vuelve a montar y pide la lista actualizada
  const [version, setVersion] = useState(0);

  const guardar = async (datos: PersonaDatos) => {
    if (editando === "nueva") await crearPersona(datos);
    else if (editando) await actualizarPersona(editando.id, datos);
    setEditando(null);
    setVersion((v) => v + 1);
    toast.success("Persona guardada");
  };

  if (editando) {
    return (
      <PersonaFormulario
        {...(editando === "nueva" ? {} : { inicial: editando })}
        accion="Guardar persona"
        onGuardar={guardar}
        onCancelar={() => setEditando(null)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">Directorio de todas las copropiedades.</p>
        <Button size="sm" onClick={() => setEditando("nueva")}>
          <Plus />
          Nueva persona
        </Button>
      </div>
      <BuscadorPersonas
        key={version}
        acciones={(persona, recargar) => (
          <>
            <Button size="sm" variant="ghost" onClick={() => setEditando(persona)}>
              Editar
            </Button>
            <BotonConfirmar
              texto="Borrar"
              onConfirmar={async () => {
                await borrarPersona(persona.id);
                recargar();
                toast.success("Persona borrada");
              }}
            />
          </>
        )}
      />
    </div>
  );
}
