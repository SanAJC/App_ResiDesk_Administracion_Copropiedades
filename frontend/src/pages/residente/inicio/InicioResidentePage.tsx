import { Link } from "react-router-dom";
import { Wallet, CalendarDays, MessageSquare, ArrowUpRight, Plus } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { useSesion } from "@/context/SesionContext";
import { nombreDe } from "@/lib/sesion";
import { money } from "@/lib/residesk";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/common/Status";
import building from "@/assets/Build-Hero.webp";

export function InicioResidentePage() {
  const { bookings, requests } = useDemo();
  const { usuario } = useSesion();
  const next = bookings.find(
    (b) =>
      b.property === "alameda" &&
      b.unit === "T2-504" &&
      !["Cancelada", "Rechazada"].includes(b.status),
  );
  return (
    <>
      <section className="resident-welcome">
        <img src={building} alt="Edificio de la comunidad" />
        <div>
          <p className="eyebrow">TU COMUNIDAD</p>
          <h1>Hola, {nombreDe(usuario).split(" ")[0]}.</h1>
          <p>Qué bueno tenerte en casa.</p>
          <Button asChild>
            <Link to="/residente/reservar">
              <Plus />
              Reservar una zona
            </Link>
          </Button>
        </div>
      </section>
      <div className="resident-home-grid">
        <section className="resident-overview">
          <div className="resident-section-heading">
            <CalendarDays />
            <h2>Tu próxima reserva</h2>
          </div>
          {next ? (
            <>
              <Status>{next.status}</Status>
              <h3>{next.zone}</h3>
              <p>
                {next.date.split("-").reverse().join("/")} · {next.time}
              </p>
              <Button variant="link" asChild>
                <Link to="/residente/reservas">
                  Ver mis reservas
                  <ArrowUpRight />
                </Link>
              </Button>
            </>
          ) : (
            <p>Aún no tienes reservas activas.</p>
          )}
        </section>
        <section className="resident-overview">
          <div className="resident-section-heading">
            <Wallet />
            <h2>Tu estado de cuenta</h2>
          </div>
          <Status>En mora</Status>
          <h3>{money(1250000)}</h3>
          <p>Saldo pendiente · Corte 30 nov. 2026</p>
          <Button variant="link" asChild>
            <Link to="/residente/cuenta">
              Consultar cuenta
              <ArrowUpRight />
            </Link>
          </Button>
        </section>
      </div>
      <section className="resident-contact">
        <div>
          <MessageSquare />
          <div>
            <h2>¿Algo necesita atención?</h2>
            <p>
              {
                requests.filter(
                  (r) => r.property === "alameda" && r.unit === "T2-504" && r.status !== "Cerrada",
                ).length
              }{" "}
              solicitudes abiertas con tu administración
            </p>
          </div>
        </div>
        <Button variant="outline" asChild>
          <Link to="/residente/solicitudes">
            Mis solicitudes
            <ArrowUpRight />
          </Link>
        </Button>
      </section>
    </>
  );
}
