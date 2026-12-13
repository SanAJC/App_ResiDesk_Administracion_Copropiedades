import { Building2, Wallet, CalendarDays, MessageSquare } from "lucide-react";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { money } from "@/lib/residesk";
import { Status } from "@/components/common/Status";
import { CommunityName } from "@/components/common/CommunityName";
import { Table } from "@/components/common/Table";
import { Stats } from "@/components/common/Stats";
import { SectionHeader } from "@/components/common/SectionHeader";
import { DashboardCharts } from "./components/DashboardCharts";
import { PropertyBanner } from "./components/PropertyBanner";

export function PanelPage() {
  const { communities, property, bookings, requests } = useDemo();
  const visible = communities.filter((p) => property === "all" || p.id === property);
  const { copropiedades } = useCopropiedades();
  const activas = copropiedades.filter(
    (c) => c.activa && (property === "all" || String(c.id) === property),
  );
  const filteredBookings = bookings.filter((b) => property === "all" || b.property === property);
  const filteredRequests = requests.filter((r) => property === "all" || r.property === property);
  return (
    <>
      <PropertyBanner />
      <Stats
        items={[
          {
            label: "Copropiedades",
            value: String(activas.length).padStart(2, "0"),
            note: `${activas.reduce((s, c) => s + c.numero_unidades, 0)} unidades administradas`,
            icon: Building2,
          },
          {
            label: "Cartera en mora",
            value: money(visible.reduce((s, p) => s + p.debt, 0)),
            note: "Corte · 30 de noviembre",
            icon: Wallet,
          },
          {
            label: "Próximas reservas",
            value: String(
              filteredBookings.filter((b) => b.status !== "Rechazada" && b.status !== "Cancelada")
                .length,
            ).padStart(2, "0"),
            note: "Zonas comunes · esta semana",
            icon: CalendarDays,
          },
          {
            label: "Solicitudes abiertas",
            value: String(filteredRequests.filter((r) => r.status !== "Cerrada").length).padStart(
              2,
              "0",
            ),
            note: "Pendientes de seguimiento",
            icon: MessageSquare,
          },
        ]}
      />
      <DashboardCharts debt={visible.reduce((sum, p) => sum + p.debt, 0)} />
      <section className="section-surface mt-1">
        <SectionHeader title="Próximas reservas" link="Ver todas" to="/reservas" />
        <Table headers={["Zona común", "Copropiedad", "Unidad", "Fecha y horario", "Estado"]}>
          {filteredBookings.map((b) => (
            <tr key={b.id}>
              <td className="font-medium">{b.zone}</td>
              <td>
                <CommunityName id={b.property} />
              </td>
              <td>{b.unit}</td>
              <td>
                {b.date.split("-").reverse().join("/")}
                <small className="block text-muted-foreground">{b.time}</small>
              </td>
              <td>
                <Status>{b.status}</Status>
              </td>
            </tr>
          ))}
        </Table>
      </section>
    </>
  );
}
