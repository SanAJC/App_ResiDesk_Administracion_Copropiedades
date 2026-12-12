import { Link } from "react-router-dom";
import { CalendarDays, ArrowUpRight, MoreHorizontal } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { Button } from "@/components/ui/button";
import buildingAsset from "@/assets/Build-Hero.webp";

export function PropertyBanner() {
  const { communities, property } = useDemo();
  const selected = communities.find((p) => p.id === property) ?? communities[0];
  return (
    <section className="property-banner original-banner">
      <img src={buildingAsset} alt="Edificio residencial con balcones amarillos" />
      <div className="banner-content">
        <h1>{selected?.name ?? "Mis copropiedades"}</h1>
        <p>
          {selected?.address} · {selected?.city}
        </p>
        <p className="banner-unit-count">{selected?.units} unidades · Comunidad residencial</p>
        <div className="banner-team">
          <span>Administración</span>
          <div className="flex items-center gap-2">
            <span className="team-avatar">MA</span>
            <span className="team-avatar team-avatar-secondary">AC</span>
            <span className="team-avatar team-avatar-tertiary">LM</span>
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
