import { useCallback } from "react";
import { Clock, Mail, Send } from "lucide-react";
import { verResumen } from "@/api/recordatorios";
import { Stats } from "@/components/common/Stats";
import { useConsulta } from "@/hooks/use-consulta";

export function ResumenCupo({ copropiedadId }: { copropiedadId: number }) {
  const pedir = useCallback(
    (signal: AbortSignal) => verResumen(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error } = useConsulta(pedir);

  if (error) return <p className="empty-state">{error}</p>;
  if (!datos) return <p className="empty-state">Cargando…</p>;

  return (
    <Stats
      items={[
        {
          label: "Enviados hoy",
          value: String(datos.enviados_hoy),
          note: `Tope ${datos.limite_diario} · toda la cuenta`,
          icon: Send,
        },
        {
          label: "Enviados este mes",
          value: String(datos.enviados_mes),
          note: `Tope ${datos.limite_mensual} · toda la cuenta`,
          icon: Mail,
        },
        {
          label: "Pendientes",
          value: String(datos.pendientes),
          note: "De esta copropiedad",
          icon: Clock,
        },
      ]}
    />
  );
}
