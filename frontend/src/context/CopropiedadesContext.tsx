import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { listarCopropiedades } from "@/api/copropiedades";
import type { Copropiedad } from "@/types/copropiedad";

type Estado = "cargando" | "lista" | "error";

type Copropiedades = {
  copropiedades: Copropiedad[];
  estado: Estado;
  recargar: () => void;
  /** Añade o reemplaza la que devolvió el backend, sin volver a pedir la lista. */
  guardar: (copropiedad: Copropiedad) => void;
};

const CopropiedadesContext = createContext<Copropiedades | null>(null);

const porNombre = (a: Copropiedad, b: Copropiedad) => a.nombre.localeCompare(b.nombre, "es");

// Solo envuelve las rutas de administración: al cerrar sesión se descarta la lista
export function CopropiedadesProvider({ children }: { children: ReactNode }) {
  const [copropiedades, setCopropiedades] = useState<Copropiedad[]>([]);
  const [estado, setEstado] = useState<Estado>("cargando");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    listarCopropiedades(control.signal)
      .then((lista) => {
        setCopropiedades(lista);
        setEstado("lista");
      })
      .catch(() => {
        if (!control.signal.aborted) setEstado("error");
      });
    return () => control.abort();
  }, [intento]);

  const acciones = useMemo(
    () => ({
      recargar: () => {
        setEstado("cargando");
        setIntento((n) => n + 1);
      },
      guardar: (nueva: Copropiedad) =>
        setCopropiedades((lista) =>
          [...lista.filter((c) => c.id !== nueva.id), nueva].sort(porNombre),
        ),
    }),
    [],
  );

  const valor = useMemo(
    () => ({ copropiedades, estado, ...acciones }),
    [copropiedades, estado, acciones],
  );

  return <CopropiedadesContext.Provider value={valor}>{children}</CopropiedadesContext.Provider>;
}

export function useCopropiedades() {
  const contexto = useContext(CopropiedadesContext);
  if (!contexto) throw new Error("useCopropiedades debe usarse dentro de CopropiedadesProvider");
  return contexto;
}
