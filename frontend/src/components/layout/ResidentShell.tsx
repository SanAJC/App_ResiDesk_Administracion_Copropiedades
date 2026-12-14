import { type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Wallet, CalendarDays, MessageSquare, LogOut, Home, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/app-logo.png";
import { useSesion } from "@/context/SesionContext";
import { useCerrarSesion } from "@/hooks/use-cerrar-sesion";
import { iniciales, nombreDe } from "@/lib/sesion";

const navigation = [
  { to: "/residente", label: "Inicio", icon: Home },
  { to: "/residente/reservas", label: "Mis reservas", icon: CalendarDays },
  { to: "/residente/solicitudes", label: "Mis solicitudes", icon: MessageSquare },
  { to: "/residente/asambleas", label: "Asambleas", icon: Users },
  { to: "/residente/cuenta", label: "Mi cuenta", icon: Wallet },
] as const;

export function ResidentShell({ children }: { children: ReactNode }) {
  const pathname = useLocation().pathname;
  const { usuario } = useSesion();
  const cerrarSesion = useCerrarSesion();
  const nombre = nombreDe(usuario);
  return (
    <div className="resident-app">
      <header className="resident-topbar">
        <Link to="/residente" className="auth-brand">
          <img src={logo} alt="" />
          ResiDesk<span className="resident-label">Residentes</span>
        </Link>
        <div className="resident-identity">
          <span className="initials bg-brand">{iniciales(nombre)}</span>
          <span>
            {nombre}
            <small>Residente</small>
          </span>
          <Button
            variant="ghost"
            size="icon"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            onClick={cerrarSesion}
          >
            <LogOut />
          </Button>
        </div>
      </header>
      <nav className="resident-navigation" aria-label="Mi comunidad">
        {navigation.map(({ to, label, icon: Icon }) => (
          <Button
            key={to}
            variant="ghost"
            asChild
            className={pathname === to ? "resident-nav-active" : ""}
          >
            <Link to={to} aria-current={pathname === to ? "page" : undefined}>
              <Icon />
              {label}
            </Link>
          </Button>
        ))}
      </nav>
      <main className="resident-content">{children}</main>
      <footer className="resident-footer">
        ResiDesk © 2026 · Comunidad de demostración · Los datos no se guardan al recargar.
      </footer>
    </div>
  );
}
