import { Link } from "react-router-dom";
import logo from "@/assets/app-logo.png";
import { InstallButton } from "./InstallButton";

const ENLACES = [
  { href: "#funciones", label: "Qué puedes hacer" },
  { href: "#empezar", label: "Cómo empezar" },
  { href: "#instalar", label: "Instalar" },
  { href: "#preguntas", label: "Preguntas" },
];

export function LandingHeader() {
  return (
    <header className="mx-auto max-w-6xl px-5">
      <div className="flex h-20 items-center justify-between gap-4 border-b border-foreground/15">
        <Link to="/" className="flex items-center gap-2 text-xl font-semibold">
          <img src={logo} alt="" className="size-9 rounded-lg" />
          ResiDesk
        </Link>
        <nav aria-label="Secciones" className="hidden gap-8 text-sm md:flex">
          {ENLACES.map(({ href, label }) => (
            <a key={href} href={href} className="hover:text-muted-foreground">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <Link to="/acceso" className="hidden text-sm font-medium sm:block">
            Iniciar sesión
          </Link>
          <InstallButton className="h-10 px-4" />
        </div>
      </div>
    </header>
  );
}
