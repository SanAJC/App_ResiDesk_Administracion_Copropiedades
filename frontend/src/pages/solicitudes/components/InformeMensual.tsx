import { useCallback, useState } from "react";
import { ArrowLeft, Printer } from "lucide-react";
import { verInforme } from "@/api/solicitudes";
import { Field } from "@/components/common/Field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import { hoyBogota } from "@/lib/fecha";
import type { Copropiedad } from "@/types/copropiedad";
import { HojaInforme } from "./HojaInforme";

type Props = {
  copropiedades: Copropiedad[];
  inicial: number;
  onVolver: () => void;
};

export function InformeMensual({ copropiedades, inicial, onVolver }: Props) {
  const [copropiedadId, setCopropiedadId] = useState(inicial);
  const [mes, setMes] = useState(() => hoyBogota().slice(0, 7));
  const pedir = useCallback(
    (signal: AbortSignal) => verInforme(copropiedadId, mes, signal),
    [copropiedadId, mes],
  );
  const { datos, error } = useConsulta(pedir);
  // Mientras llega el pedido nuevo no se muestra (ni imprime) el anterior
  const informe = datos?.mes === mes && datos.copropiedad.id === copropiedadId ? datos : null;

  return (
    <>
      <div className="no-imprimir flex flex-wrap items-end gap-3 mb-4">
        <Button variant="ghost" onClick={onVolver}>
          <ArrowLeft />
          Volver a la bandeja
        </Button>
        <Field label="Copropiedad">
          <select
            className="form-select"
            value={copropiedadId}
            onChange={(e) => setCopropiedadId(Number(e.target.value))}
          >
            {copropiedades.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Mes">
          <Input
            type="month"
            value={mes}
            onChange={(e) => e.target.value && setMes(e.target.value)}
          />
        </Field>
        <Button className="mb-4" disabled={!informe} onClick={() => window.print()}>
          <Printer />
          Imprimir o guardar PDF
        </Button>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!informe && !error && <p className="empty-state">Cargando…</p>}
      {informe && <HojaInforme informe={informe} />}
    </>
  );
}
