import { type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Wallet, CalendarDays, MessageSquare, LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/app-logo.png";

const navigation = [
  { to: "/residente", label: "Inicio", icon: Home },
  { to: "/residente/reservas", label: "Mis reservas", icon: CalendarDays },
  { to: "/residente/solicitudes", label: "Mis solicitudes", icon: MessageSquare },
  { to: "/residente/cuenta", label: "Mi cuenta", icon: Wallet },
] as const;

export function ResidentShell({ children }: { children: ReactNode }) {
  const pathname = useLocation().pathname;
  return (
    <div className="resident-app">
      <header className="resident-topbar">
        <Link to="/residente" className="auth-brand">
          <img src={logo} alt="" />
          ResiDesk<span className="resident-label">Residentes</span>
        </Link>
        <div className="resident-identity">
          <span className="initials bg-brand">LM</span>
          <span>
            Laura Martínez<small>Alameda del Parque · T2-504</small>
          </span>
          <Button variant="ghost" size="icon" asChild title="Volver al acceso">
            <Link to="/acceso" aria-label="Volver al acceso">
              <LogOut />
            </Link>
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
