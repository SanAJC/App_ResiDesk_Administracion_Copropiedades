import { Link } from "react-router-dom";
import { CalendarDays, ArrowUpRight, MoreHorizontal } from "lucide-react";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { useSesion } from "@/context/SesionContext";
import { iniciales, nombreDe } from "@/lib/sesion";
import { Button } from "@/components/ui/button";
import buildingAsset from "@/assets/edificio.webp";

export function PropertyBanner() {
  const { property } = useDemo();
  const { copropiedades } = useCopropiedades();
  const { usuario } = useSesion();
  const elegida = copropiedades.find((c) => String(c.id) === property);
  const activas = copropiedades.filter((c) => c.activa).length;
  return (
    <section className="property-banner original-banner">
      <img src={buildingAsset} alt="Edificio residencial con balcones amarillos" />
      <div className="banner-content">
        <h1>{elegida?.nombre ?? "Todas las copropiedades"}</h1>
        <p>
          {elegida
            ? `${elegida.direccion} · ${elegida.ciudad.nombre}`
            : copropiedades.length
              ? `${activas} ${activas === 1 ? "copropiedad activa" : "copropiedades activas"}`
              : "Crea tu primera copropiedad para empezar."}
        </p>
        {elegida && (
          <p className="banner-unit-count">
            {elegida.numero_unidades} unidades · Comunidad residencial
          </p>
        )}
        <div className="banner-team">
          <span>Administración</span>
          <div className="flex items-center gap-2">
            <span className="team-avatar">{iniciales(nombreDe(usuario))}</span>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/copropiedades">
                Ver comunidad
                <ArrowUpRight className="size-3" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <div className="banner-actions">
        <Button variant="ghost" size="icon" asChild title="Ver copropiedad">
          <Link to="/copropiedades" aria-label="Ver copropiedad">
            <ArrowUpRight />
          </Link>
        </Button>
        <Button variant="ghost" size="icon" asChild title="Ver reservas">
          <Link to="/reservas" aria-label="Ver reservas">
            <CalendarDays />
          </Link>
        </Button>
        <Button variant="ghost" size="icon" asChild title="Más información de la comunidad">
          <Link to="/copropiedades" aria-label="Más información de la comunidad">
            <MoreHorizontal />
          </Link>
        </Button>
      </div>
    </section>
  );
}
