import { useState } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/common/PageTitle";
import { EnvioManualModal } from "./components/EnvioManualModal";
import { Plantillas } from "./components/Plantillas";
import { Programacion } from "./components/Programacion";
import { RegistroEnvios } from "./components/RegistroEnvios";
import { VistaPreviaModal } from "./components/VistaPreviaModal";

export function RecordatoriosPage() {
  const [tab, setTab] = useState("Programación");
  const [template, setTemplate] = useState(
    "Hola {{nombre}},\n\nTu unidad {{unidad}} registra un saldo pendiente de {{saldo}} con fecha de corte {{fecha_corte}}.\n\nPuedes realizar tu pago a la cuenta registrada por la administración. Gracias por mantener tu comunidad al día.",
  );
  const [preview, setPreview] = useState(false);
  const [send, setSend] = useState(false);
  return (
    <>
      <PageTitle
        title="Recordatorios"
        subtitle="Comunicaciones de cartera, claras y oportunas."
        action={
          <Button onClick={() => setSend(true)}>
            <Mail />
            Preparar envío manual
          </Button>
        }
      />
      <div className="tabs-row">
        {["Programación", "Plantillas", "Registro de envíos"].map((t) => (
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
      {tab === "Programación" && <Programacion />}
      {tab === "Plantillas" && (
        <Plantillas
          template={template}
          onTemplate={setTemplate}
          onPreview={() => setPreview(true)}
        />
      )}
      {tab === "Registro de envíos" && <RegistroEnvios />}
      <VistaPreviaModal template={template} open={preview} onClose={() => setPreview(false)} />
      <EnvioManualModal open={send} onClose={() => setSend(false)} />
    </>
  );
}
