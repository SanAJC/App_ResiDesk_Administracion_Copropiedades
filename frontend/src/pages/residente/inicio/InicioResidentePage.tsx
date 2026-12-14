import { Link } from "react-router-dom";
import { MessageSquare, ArrowUpRight, Plus } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { useSesion } from "@/context/SesionContext";
import { nombreDe } from "@/lib/sesion";
import { Button } from "@/components/ui/button";
import building from "@/assets/Build-Hero.webp";
import { TarjetaCuenta } from "./components/TarjetaCuenta";
import { TarjetaReserva } from "./components/TarjetaReserva";

export function InicioResidentePage() {
  const { requests } = useDemo();
  const { usuario } = useSesion();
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
        <TarjetaReserva />
        <TarjetaCuenta />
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
