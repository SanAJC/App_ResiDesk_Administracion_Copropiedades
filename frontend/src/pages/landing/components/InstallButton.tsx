import { Link } from "react-router-dom";
import { ArrowUpRight, Download } from "lucide-react";
import { useInstallApp } from "@/hooks/use-install-app";
import { cn } from "@/lib/utils";

const ESTILO =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-foreground transition hover:brightness-95";

export function InstallButton({ className }: { className?: string }) {
  const { disponible, instalada, instalar } = useInstallApp();

  if (instalada) {
    return (
      <Link to="/acceso" className={cn(ESTILO, className)}>
        Abrir la app
        <ArrowUpRight className="size-4" />
      </Link>
    );
  }

  // Sin aviso del navegador (iPhone, por ejemplo) se llevan los pasos a la vista
  const alPulsar = () => {
    if (disponible) void instalar();
    else document.getElementById("instalar")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <button type="button" onClick={alPulsar} className={cn(ESTILO, className)}>
      <Download className="size-4" />
      Instalar la app
    </button>
  );
}
