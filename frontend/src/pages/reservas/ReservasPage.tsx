import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Field } from "@/components/common/Field";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { ReservasDeCopropiedad } from "./components/ReservasDeCopropiedad";

export function ReservasPage() {
  const { property, setProperty } = useDemo();
  const { copropiedades, estado } = useCopropiedades();
  const [tab, setTab] = useState("Solicitudes de reserva");
  // Las zonas son de una copropiedad: con "todas" se muestra la primera
  const actual = copropiedades.find((c) => String(c.id) === property) ?? copropiedades[0];

  return (
    <>
      <PageTitle
        title="Reservas"
        subtitle="Administra la disponibilidad y las solicitudes de zonas comunes."
        action={
          actual && (
            <Button onClick={() => setTab("Zonas y reglas")}>
              <CalendarDays />
              Zonas y reglas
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
          <ReservasDeCopropiedad
            key={actual.id}
            copropiedadId={actual.id}
            tab={tab}
            onTab={setTab}
          />
        </>
      )}
    </>
  );
}
