import { useEffect, useState } from "react";

/** Pide datos al montar y cuando cambia `pedir`, que debe venir de useCallback o de `api/`. */
export function useConsulta<T>(pedir: (signal: AbortSignal) => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const control = new AbortController();
    pedir(control.signal)
      .then((respuesta) => {
        setDatos(respuesta);
        setError("");
      })
      .catch((e: { message: string }) => {
        if (!control.signal.aborted) setError(e.message);
      });
    return () => control.abort();
  }, [pedir, version]);

  return { datos, error, recargar: () => setVersion((v) => v + 1) };
}
