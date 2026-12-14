import { SectionHeader } from "@/components/common/SectionHeader";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { turnoDe } from "@/lib/fecha";
import { ESTADOS_RESERVA } from "@/lib/reserva";
import type { ReservaProxima } from "@/types/panel";

export function ProximasReservas({ reservas }: { reservas: ReservaProxima[] }) {
  return (
    <section className="section-surface mt-1">
      <SectionHeader title="Próximas reservas" link="Ver todas" to="/reservas" />
      {!reservas.length ? (
        <p className="empty-state">No hay reservas por venir.</p>
      ) : (
        <Table headers={["Zona común", "Copropiedad", "Unidad", "Fecha y horario", "Estado"]}>
          {reservas.map((r) => (
            <tr key={r.id}>
              <td className="font-medium">{r.zona}</td>
              <td>{r.copropiedad}</td>
              <td>{r.unidad}</td>
              <td>{turnoDe(r)}</td>
              <td>
                <Status>{ESTADOS_RESERVA[r.estado]}</Status>
              </td>
            </tr>
          ))}
        </Table>
      )}
    </section>
  );
}
