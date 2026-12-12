import { Check, X } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/common/Status";
import { CommunityName } from "@/components/common/CommunityName";
import { Table } from "@/components/common/Table";
import type { Booking } from "@/lib/residesk";

export function SolicitudesReserva({
  visible,
  status,
  onStatus,
}: {
  visible: Booking[];
  status: string;
  onStatus: (status: string) => void;
}) {
  const { setBookings } = useDemo();
  return (
    <section className="section-surface">
      <div className="toolbar">
        <h2>Solicitudes de reserva</h2>
        <select
          aria-label="Estado de reserva"
          className="form-select w-auto"
          value={status}
          onChange={(e) => onStatus(e.target.value)}
        >
          {["Todos", "Pendiente", "Confirmada", "Rechazada", "Cancelada"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <Table headers={["Radicado / zona", "Copropiedad", "Unidad", "Fecha", "Estado", "Acciones"]}>
        {visible.map((b) => (
          <tr key={b.id}>
            <td>
              <strong>{b.zone}</strong>
              <small className="block text-muted-foreground">{b.id}</small>
            </td>
            <td>
              <CommunityName id={b.property} />
            </td>
            <td>{b.unit}</td>
            <td>
              {b.date}
              <small className="block text-muted-foreground">{b.time}</small>
            </td>
            <td>
              <Status>{b.status}</Status>
            </td>
            <td>
              {b.status === "Pendiente" ? (
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="outline"
                    title="Aprobar reserva"
                    onClick={() =>
                      setBookings((prev) =>
                        prev.map((item) =>
                          item.id === b.id ? { ...item, status: "Confirmada" } : item,
                        ),
                      )
                    }
                  >
                    <Check />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    title="Rechazar reserva"
                    onClick={() =>
                      setBookings((prev) =>
                        prev.map((item) =>
                          item.id === b.id ? { ...item, status: "Rechazada" } : item,
                        ),
                      )
                    }
                  >
                    <X />
                  </Button>
                </div>
              ) : (
                <span className="text-xs text-muted-foreground">Revisada</span>
              )}
            </td>
          </tr>
        ))}
      </Table>
      {!visible.length && <p className="empty-state">No hay reservas en este estado.</p>}
    </section>
  );
}
