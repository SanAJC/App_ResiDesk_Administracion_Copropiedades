import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Plus } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/common/Status";
import { Modal } from "@/components/common/Modal";

export function MisReservasPage() {
  const { bookings, setBookings } = useDemo();
  const [cancel, setCancel] = useState<string | null>(null);
  const mine = bookings.filter((b) => b.property === "alameda" && b.unit === "T2-504");
  return (
    <>
      <div className="resident-page-heading">
        <h1>Mis reservas</h1>
        <Button asChild>
          <Link to="/residente/reservar">
            <Plus />
            Nueva reserva
          </Link>
        </Button>
      </div>
      <div className="resident-list">
        {mine.map((b) => (
          <article className="resident-list-item" key={b.id}>
            <span className="resident-list-icon">
              <CalendarDays />
            </span>
            <div>
              <h2>{b.zone}</h2>
              <p>
                {b.date.split("-").reverse().join("/")} · {b.time}
              </p>
              <small>{b.id}</small>
            </div>
            <Status>{b.status}</Status>
            {!["Cancelada", "Rechazada"].includes(b.status) && (
              <Button variant="ghost" onClick={() => setCancel(b.id)}>
                Cancelar
              </Button>
            )}
          </article>
        ))}
      </div>
      {!mine.length && <p className="empty-state">Aún no tienes reservas.</p>}
      <Modal title="¿Cancelar esta reserva?" open={!!cancel} onClose={() => setCancel(null)}>
        <p>El turno volverá a estar disponible en esta demostración.</p>
        <Button
          variant="destructive"
          onClick={() => {
            setBookings((prev) =>
              prev.map((b) => (b.id === cancel ? { ...b, status: "Cancelada" } : b)),
            );
            setCancel(null);
          }}
        >
          Sí, cancelar reserva
        </Button>
      </Modal>
    </>
  );
}
