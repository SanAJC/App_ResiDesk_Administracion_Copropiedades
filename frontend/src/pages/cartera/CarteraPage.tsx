import { useState } from "react";
import { Upload } from "lucide-react";
import { Field } from "@/components/common/Field";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { CargarArchivo } from "./components/CargarArchivo";
import { EstadoCartera } from "./components/EstadoCartera";
import { HistorialCargas } from "./components/HistorialCargas";

const PESTANAS = ["Estado de cartera", "Cargar archivo", "Historial de cargas"];

export function CarteraPage() {
  const { property, setProperty } = useDemo();
  const { copropiedades, estado } = useCopropiedades();
  const [tab, setTab] = useState("Estado de cartera");
  // La cartera siempre es de una copropiedad: con "todas" se muestra la primera
  const actual = copropiedades.find((c) => String(c.id) === property) ?? copropiedades[0];
  const verEstado = () => setTab("Estado de cartera");

  return (
    <>
      <PageTitle
        title="Cartera"
        subtitle="Saldos por unidad e historial de tus cargas mensuales."
        action={
          actual && (
            <Button onClick={() => setTab("Cargar archivo")}>
              <Upload />
              Cargar cartera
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
          <div className="tabs-row">
            {PESTANAS.map((t) => (
              <Button
                variant="ghost"
                key={t}
                onClick={() => setTab(t)}
                className={t === tab ? "tab-active" : ""}
              >
                {t}
              </Button>
            ))}
          </div>
          {/* La clave reinicia cada vista al cambiar de copropiedad */}
          <div key={actual.id}>
            {tab === "Estado de cartera" && <EstadoCartera copropiedadId={actual.id} />}
            {tab === "Cargar archivo" && (
              <CargarArchivo copropiedadId={actual.id} onConfirmada={verEstado} />
            )}
            {tab === "Historial de cargas" && (
              <HistorialCargas copropiedadId={actual.id} onConfirmada={verEstado} />
            )}
          </div>
        </>
      )}
    </>
  );
}
