import { useState } from "react";
import { Users, ArrowUpRight, Plus, FileText } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/common/PageTitle";
import { Status } from "@/components/common/Status";
import { CommunityName } from "@/components/common/CommunityName";
import { Table } from "@/components/common/Table";
import { SectionHeader } from "@/components/common/SectionHeader";
import { NuevaConvocatoriaModal } from "./components/NuevaConvocatoriaModal";
import { SeguimientoModal } from "./components/SeguimientoModal";

export function AsambleasPage() {
  const { communities, property } = useDemo();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(false);
  const [rows, setRows] = useState([
    {
      name: "Asamblea general ordinaria",
      property: "alameda",
      date: "2026-12-12",
      mode: "Mixta",
      status: "Programada",
    },
  ]);
  return (
    <>
      <PageTitle
        title="Asambleas"
        subtitle="Convocatorias, documentos y seguimiento de entrega."
        action={
          <Button onClick={() => setOpen(true)}>
            <Plus />
            Nueva convocatoria
          </Button>
        }
      />
      <section className="section-surface">
        <SectionHeader title="Próximas asambleas" />
        <Table headers={["Asamblea", "Copropiedad", "Fecha", "Modalidad", "Estado", ""]}>
          {rows
            .filter((r) => property === "all" || r.property === property)
            .map((r, i) => (
              <tr key={i}>
                <td>
                  <strong>{r.name}</strong>
                  <small className="block text-muted-foreground">Convocatoria a propietarios</small>
                </td>
                <td>
                  <CommunityName id={r.property} />
                </td>
                <td>
                  {r.date}
                  <small className="block text-muted-foreground">09:00</small>
                </td>
                <td>{r.mode}</td>
                <td>
                  <Status>{r.status}</Status>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Ver convocatoria"
                    onClick={() => setDetail(true)}
                  >
                    <ArrowUpRight />
                  </Button>
                </td>
              </tr>
            ))}
        </Table>
      </section>
      <div className="dashboard-columns mt-1">
        <section className="section-surface">
          <SectionHeader title="Documentos de la convocatoria" />
          {[
            "Estados financieros",
            "Presupuesto anual",
            "Formato de poder",
            "Relación de propietarios morosos",
          ].map((d) => (
            <div className="schedule-row" key={d}>
              <FileText className="size-5 text-muted-foreground" />
              <span className="text-sm flex-1">{d}</span>
              <span className="text-xs text-muted-foreground">Por adjuntar</span>
            </div>
          ))}
        </section>
        <section className="section-surface">
          <SectionHeader title="Historial de convocatorias" />
          <div className="activity-item">
            <span className="activity-icon bg-panel">
              <Users />
            </span>
            <div>
              <strong>Asamblea extraordinaria</strong>
              <p>Los Olivos · 15 de octubre de 2026</p>
              <small>96 propietarios convocados · ejemplo</small>
            </div>
          </div>
          <p className="notice">
            Las convocatorias ordinarias requieren al menos 15 días calendario de anticipación.
            Validar el reglamento y los requisitos legales aplicables.
          </p>
        </section>
      </div>
      <NuevaConvocatoriaModal
        open={open}
        onClose={() => setOpen(false)}
        onAdd={(assembly) => setRows((prev) => [...prev, assembly])}
      />
      <SeguimientoModal open={detail} onClose={() => setDetail(false)} />
    </>
  );
}
