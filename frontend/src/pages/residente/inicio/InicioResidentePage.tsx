import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useSesion } from "@/context/SesionContext";
import { nombreDe } from "@/lib/sesion";
import { Button } from "@/components/ui/button";
import building from "@/assets/Build-Hero.webp";
import { TarjetaAsamblea } from "./components/TarjetaAsamblea";
import { TarjetaCuenta } from "./components/TarjetaCuenta";
import { TarjetaReserva } from "./components/TarjetaReserva";
import { TarjetaSolicitudes } from "./components/TarjetaSolicitudes";

export function InicioResidentePage() {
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
      <TarjetaAsamblea />
      <TarjetaSolicitudes />
    </>
  );
}
