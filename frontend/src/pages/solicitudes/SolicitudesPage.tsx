import { useState } from "react";
import {
  MessageSquare,
  ArrowUpRight,
  ArrowDownToLine,
  FileText,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/common/PageTitle";
import { Status } from "@/components/common/Status";
import { CommunityName } from "@/components/common/CommunityName";
import { Table } from "@/components/common/Table";
import { Stats } from "@/components/common/Stats";
import { DetalleSolicitudModal } from "./components/DetalleSolicitudModal";
import { InformeModal } from "./components/InformeModal";

export function SolicitudesPage() {
  const { property, requests } = useDemo();
  const [status, setStatus] = useState("Todos");
  const [active, setActive] = useState<string | null>(null);
  const [opened, setOpened] = useState(0);
  const [showReport, setShowReport] = useState(false);
  const item = requests.find((r) => r.id === active);
  const visible = requests.filter(
    (r) =>
      (property === "all" || r.property === property) &&
      (status === "Todos" || r.status === status),
  );
  return (
    <>
      <PageTitle
        title="Solicitudes"
        subtitle="Peticiones, quejas, reclamos y reportes de tus residentes."
        action={
          <Button variant="outline" onClick={() => setShowReport(true)}>
            <ArrowDownToLine />
            Informe mensual
          </Button>
        }
      />
      <Stats
        items={[
          {
            label: "Radicadas",
            value: String(visible.filter((r) => r.status === "Radicada").length),
            note: "Por asignar",
            icon: MessageSquare,
          },
          {
            label: "En gestión",
            value: String(visible.filter((r) => r.status === "En gestión").length),
            note: "Con seguimiento activo",
            icon: Clock,
          },
          {
            label: "Respondidas",
            value: String(visible.filter((r) => r.status === "Respondida").length),
            note: "Respuesta registrada",
            icon: CheckCircle2,
          },
          {
            label: "Cerradas",
            value: String(visible.filter((r) => r.status === "Cerrada").length),
            note: "En el historial",
            icon: FileText,
          },
        ]}
      />
      <section className="section-surface">
        <div className="toolbar">
          <h2>Bandeja de solicitudes</h2>
          <select
            aria-label="Estado de solicitud"
            className="form-select w-auto"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {["Todos", "Radicada", "En gestión", "Respondida", "Cerrada"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <Table headers={["Radicado / asunto", "Categoría", "Copropiedad", "Unidad", "Estado", ""]}>
          {visible.map((r) => (
            <tr key={r.id}>
              <td>
                <strong>{r.title}</strong>
                <small className="block text-muted-foreground">{r.id} · 20 nov. 2026</small>
              </td>
              <td>{r.category}</td>
              <td>
                <CommunityName id={r.property} />
              </td>
              <td>{r.unit}</td>
              <td>
                <Status>{r.status}</Status>
              </td>
              <td>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Abrir solicitud"
                  onClick={() => {
                    setActive(r.id);
                    setOpened((count) => count + 1);
                  }}
                >
                  <ArrowUpRight />
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        {!visible.length && <p className="empty-state">No hay solicitudes con este filtro.</p>}
      </section>
      <DetalleSolicitudModal key={opened} item={item} onClose={() => setActive(null)} />
      <InformeModal visible={visible} open={showReport} onClose={() => setShowReport(false)} />
    </>
  );
}
