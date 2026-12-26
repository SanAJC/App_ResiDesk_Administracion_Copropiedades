import { useState } from "react";
import { Mail } from "lucide-react";
import { Field } from "@/components/common/Field";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { EnvioManualModal } from "./components/EnvioManualModal";
import { Programacion } from "./components/Programacion";
import { RegistroEnvios } from "./components/RegistroEnvios";
import { ResumenCupo } from "./components/ResumenCupo";

export function RecordatoriosPage() {
  const { property, setProperty } = useDemo();
  const { copropiedades, estado } = useCopropiedades();
  const [tab, setTab] = useState("Programación");
  const [enviando, setEnviando] = useState(false);
  // Cambia tras un envío para volver a pedir el cupo y el registro
  const [version, setVersion] = useState(0);
  // Los recordatorios son de una copropiedad: con "todas" se muestra la primera
  const actual = copropiedades.find((c) => String(c.id) === property) ?? copropiedades[0];

  return (
    <>
      <PageTitle
        title="Recordatorios"
        subtitle="Recordatorios de pago a los propietarios en mora."
        action={
          actual && (
            <Button onClick={() => setEnviando(true)}>
              <Mail />
              Envío manual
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
          <ResumenCupo key={`${actual.id}-${version}`} copropiedadId={actual.id} />
          <div className="tabs-row">
            {["Programación", "Registro de envíos"].map((t) => (
              <Button
                variant="ghost"
                key={t}
                onClick={() => setTab(t)}
                className={tab === t ? "tab-active" : ""}
              >
                {t}
              </Button>
            ))}
          </div>
          {tab === "Programación" ? (
            <Programacion key={actual.id} copropiedadId={actual.id} />
          ) : (
            <RegistroEnvios key={`${actual.id}-${version}`} copropiedadId={actual.id} />
          )}
          {enviando && (
            <EnvioManualModal
              copropiedadId={actual.id}
              onClose={() => setEnviando(false)}
              onEnviado={() => setVersion((v) => v + 1)}
            />
          )}
        </>
      )}
    </>
  );
}
