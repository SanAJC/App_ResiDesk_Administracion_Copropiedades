import { useState } from "react";
import { Plus } from "lucide-react";
import { Field } from "@/components/common/Field";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { ListaAsambleas } from "./components/ListaAsambleas";

export function AsambleasPage() {
  const { property, setProperty } = useDemo();
  const { copropiedades, estado } = useCopropiedades();
  const [nueva, setNueva] = useState(false);
  // Las asambleas son de una copropiedad: con "todas" se muestra la primera
  const actual = copropiedades.find((c) => String(c.id) === property) ?? copropiedades[0];

  return (
    <>
      <PageTitle
        title="Asambleas"
        subtitle="Convocatorias, documentos y confirmación de asistencia."
        action={
          actual && (
            <Button onClick={() => setNueva(true)}>
              <Plus />
              Nueva asamblea
            </Button>
          )
        }
      />
      {!actual ? (
        <p className="empty-state">
          {estado === "cargando"
            ? "Cargando…"
            : estado === "error"
              ? "No se pudieron cargar las copropiedades."
              : "Crea primero una copropiedad."}
        </p>
      ) : (
        <>
          <Field label="Copropiedad">
            <select
              className="form-select"
              value={actual.id}
              onChange={(e) => setProperty(e.target.value)}
            >
              {copropiedades.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </Field>
          <ListaAsambleas
            key={actual.id}
            copropiedadId={actual.id}
            nueva={nueva}
            onCerrarNueva={() => setNueva(false)}
          />
        </>
      )}
    </>
  );
}
