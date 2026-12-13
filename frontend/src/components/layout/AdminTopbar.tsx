import { Link, useLocation } from "react-router-dom";
import { Bell, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { Button } from "@/components/ui/button";
import { nav } from "./admin-nav";
import { useSesion } from "@/context/SesionContext";
import { iniciales, nombreDe } from "@/lib/sesion";

export function AdminTopbar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { property, setProperty } = useDemo();
  const { copropiedades } = useCopropiedades();
  const pathname = useLocation().pathname;
  const { usuario } = useSesion();
  return (
    <header className="app-topbar">
      <div className="topbar-title">
        <Button
          size="icon"
          variant="ghost"
          className="menu-expand"
          title={collapsed ? "Expandir menú" : "Contraer menú"}
          aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          onClick={onToggle}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
        <span>
          {pathname === "/panel"
            ? "Resumen de copropiedades"
            : nav.find((n) => n.to === pathname)?.label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <select
          aria-label="Filtrar por copropiedad"
          value={property}
          onChange={(e) => setProperty(e.target.value)}
          className="community-select"
        >
          <option value="all">Todas las copropiedades</option>
          {copropiedades.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <Button size="icon" variant="ghost" title="Ver solicitudes pendientes" asChild>
          <Link to="/solicitudes" aria-label="Ver solicitudes pendientes">
            <Bell />
          </Link>
        </Button>
        <span className="initials bg-panel hidden sm:grid">{iniciales(nombreDe(usuario))}</span>
      </div>
    </header>
  );
}
