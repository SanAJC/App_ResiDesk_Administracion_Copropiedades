import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LogOut, ChevronDown, PanelLeftClose, Search } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import buildingAsset from "@/assets/edificio.webp";
import appLogo from "@/assets/app-logo.png";
import { nav } from "./admin-nav";
import { useSesion } from "@/context/SesionContext";
import { iniciales, nombreDe } from "@/lib/sesion";
import { useCerrarSesion } from "@/hooks/use-cerrar-sesion";
import { usePendientes } from "@/hooks/use-pendientes";

export function AdminSidebar({ onCollapse }: { onCollapse: () => void }) {
  const { property, setProperty } = useDemo();
  const pendientes = usePendientes(Number(property) || undefined);
  const { copropiedades } = useCopropiedades();
  const [search, setSearch] = useState("");
  const pathname = useLocation().pathname;
  const { usuario } = useSesion();
  const cerrarSesion = useCerrarSesion();
  const nombre = nombreDe(usuario);
  return (
    <aside className="workspace-sidebar">
      <div className="workspace-rail">
        <Link to="/panel" className="rail-logo" title="ResiDesk">
          <img src={appLogo} alt="ResiDesk" />
        </Link>
        <nav aria-label="Accesos rápidos">
          {nav.map(({ to, label, icon: Icon }) => (
            <Button
              key={to}
              size="icon"
              variant="ghost"
              asChild
              className={pathname === to ? "rail-active" : ""}
              title={label}
            >
              <Link to={to} aria-label={label} aria-current={pathname === to ? "page" : undefined}>
                <Icon />
              </Link>
            </Button>
          ))}
        </nav>
        <div className="rail-bottom">
          <Button
            variant="ghost"
            size="icon"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            onClick={cerrarSesion}
          >
            <LogOut />
          </Button>
          <span className="initials bg-brand">{iniciales(nombre)}</span>
        </div>
      </div>
      <div className="workspace-panel">
        <div className="workspace-heading">
          <div className="flex justify-between items-center">
            <Link to="/panel" className="workspace-brand">
              ResiDesk
            </Link>
            <Button
              variant="ghost"
              size="icon"
              title="Contraer menú"
              aria-label="Contraer menú"
              onClick={onCollapse}
            >
              <PanelLeftClose className="size-4" />
            </Button>
          </div>
          <div className="workspace-search">
            <Search className="size-3.5" />
            <Input
              aria-label="Buscar copropiedades en el menú"
              placeholder="Buscar copropiedades…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <nav className="workspace-section" aria-label="Administración">
          <div className="workspace-section-title">
            <span>Administración</span>
            <span>07</span>
          </div>
          {nav.map(({ to, label, icon: Icon }) => (
            <Button
              variant="ghost"
              asChild
              key={to}
              className={`workspace-nav ${pathname === to ? "workspace-nav-current" : ""}`}
            >
              <Link to={to} aria-current={pathname === to ? "page" : undefined}>
                <Icon />
                {label}
                {to === "/solicitudes" && pendientes > 0 && (
                  <span className="nav-counter">
                    {pendientes}
                  </span>
                )}
              </Link>
            </Button>
          ))}
        </nav>
        <section className="workspace-section property-section">
          <div className="workspace-section-title">
            <span>Copropiedades</span>
            <span>{copropiedades.length}</span>
          </div>
          {copropiedades
            .filter((c) => c.nombre.toLowerCase().includes(search.toLowerCase()))
            .map((c) => {
              const id = String(c.id);
              return (
                <Button
                  key={c.id}
                  variant="ghost"
                  className={`property-nav ${property === id ? "property-nav-current" : ""}`}
                  onClick={() => setProperty(property === id ? "all" : id)}
                >
                  <span className="property-nav-image">
                    <img src={c.logo_url ?? buildingAsset} alt="" />
                  </span>
                  <span>
                    <strong>{c.nombre}</strong>
                    <small>
                      {c.ciudad.nombre} · {c.numero_unidades} unidades
                    </small>
                  </span>
                  <ChevronDown className="size-3 ml-auto" />
                </Button>
              );
            })}
        </section>
        <div className="workspace-account">
          <span className="initials bg-brand">{iniciales(nombre)}</span>
          <div>
            <strong>{nombre}</strong>
            <small>Administradora</small>
          </div>
          <Button
            size="icon"
            variant="ghost"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            onClick={cerrarSesion}
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </aside>
  );
}
