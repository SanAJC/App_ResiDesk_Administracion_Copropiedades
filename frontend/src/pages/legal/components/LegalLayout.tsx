import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import logo from "@/assets/app-logo.png";

export function LegalLayout({
  titulo,
  actualizado,
  children,
}: {
  titulo: string;
  actualizado: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-5">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <img src={logo} alt="" className="h-8 w-8" />
          ResiDesk
        </Link>
        <Link to="/acceso" className="text-sm text-muted-foreground underline">
          Volver al acceso
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-5 pb-16">
        <h1 className="text-3xl font-semibold">{titulo}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Última actualización: {actualizado}</p>
        <div className="mt-8 space-y-8">{children}</div>
        <nav className="mt-12 flex gap-4 border-t border-foreground/15 pt-6 text-sm">
          <Link to="/privacidad" className="underline">
            Política de privacidad
          </Link>
          <Link to="/cookies" className="underline">
            Política de cookies
          </Link>
        </nav>
      </main>
    </div>
  );
}
