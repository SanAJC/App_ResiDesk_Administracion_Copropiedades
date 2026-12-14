import { useState } from "react";
import { ArrowDownToLine } from "lucide-react";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { Bandeja } from "./components/Bandeja";
import { InformeMensual } from "./components/InformeMensual";

export function SolicitudesPage() {
  const { property } = useDemo();
  const { copropiedades } = useCopropiedades();
  const [informe, setInforme] = useState(false);
  // El informe es de una copropiedad: con "todas" empieza en la primera
  const actual = copropiedades.find((c) => String(c.id) === property) ?? copropiedades[0];

  return (
    <>
      <div className="no-imprimir">
        <PageTitle
          title="Solicitudes"
          subtitle="Peticiones, quejas, reclamos y reportes de tus residentes."
          action={
            actual &&
            !informe && (
              <Button variant="outline" onClick={() => setInforme(true)}>
                <ArrowDownToLine />
                Informe mensual
              </Button>
            )
          }
        />
      </div>
      {informe && actual ? (
        <InformeMensual
          copropiedades={copropiedades}
          inicial={actual.id}
          onVolver={() => setInforme(false)}
        />
      ) : (
        <Bandeja key={property} copropiedadId={Number(property) || undefined} />
      )}
    </>
  );
}
