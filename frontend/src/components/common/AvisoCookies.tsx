import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CLAVE = "residesk_cookies";

// Guardar solo si ya se aceptó; si el navegador bloquea el almacenamiento, el aviso se muestra siempre
function yaAceptado() {
  try {
    return localStorage.getItem(CLAVE) === "1";
  } catch {
    return false;
  }
}

export function AvisoCookies() {
  const [visible, setVisible] = useState(() => !yaAceptado());

  if (!visible) return null;

  const aceptar = () => {
    try {
      localStorage.setItem(CLAVE, "1");
    } catch {
      // Sin almacenamiento: se oculta solo en esta visita
    }
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-xl flex-col gap-3 rounded-xl border border-foreground/15 bg-card p-4 text-sm shadow-lg sm:flex-row sm:items-center"
    >
      <p className="flex-1">
        Usamos solo cookies necesarias para mantener tu sesión. Más información en nuestra{" "}
        <Link to="/cookies" className="underline">
          política de cookies
        </Link>{" "}
        y en la{" "}
        <Link to="/privacidad" className="underline">
          política de privacidad
        </Link>
        .
      </p>
      <Button size="sm" onClick={aceptar}>
        Aceptar
      </Button>
    </div>
  );
}
