import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useSesion } from "@/context/SesionContext";
import { inicioPorRol } from "@/lib/sesion";
import type { Rol } from "@/types/auth";

/** Solo ordena la interfaz: los permisos reales los da el backend. */
export function RequiereRol({ rol, children }: { rol: Rol; children: ReactNode }) {
  const { estado, usuario, reintentar } = useSesion();

  if (estado === "cargando") return <p className="empty-state">Cargando…</p>;

  if (estado === "error") {
    return (
      <div className="empty-state">
        <p>No se pudo conectar con el servidor.</p>
        <Button onClick={reintentar}>Reintentar</Button>
      </div>
    );
  }

  if (!usuario) return <Navigate to="/acceso" replace />;
  if (usuario.rol !== rol) return <Navigate to={inicioPorRol(usuario.rol) ?? "/acceso"} replace />;

  return children;
}
