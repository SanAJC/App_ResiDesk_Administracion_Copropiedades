import { useEffect, useState } from "react";
import { verAdjunto } from "@/api/solicitudes";
import type { Adjunto } from "@/types/solicitud";

/** La foto exige sesión: se descarga con la API y se muestra como archivo local. */
export function FotoPrivada({ solicitudId, adjunto }: { solicitudId: number; adjunto: Adjunto }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let local = "";
    let vigente = true;
    verAdjunto(solicitudId, adjunto.id)
      .then((archivo) => {
        if (!vigente) return;
        local = URL.createObjectURL(archivo);
        setUrl(local);
      })
      .catch(() => vigente && setError(true));
    return () => {
      vigente = false;
      if (local) URL.revokeObjectURL(local);
    };
  }, [solicitudId, adjunto.id]);

  if (error) return <p className="text-xs text-destructive">No se pudo cargar la foto.</p>;
  if (!url) return <p className="text-xs text-muted-foreground">Cargando foto…</p>;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt={adjunto.nombre_archivo} className="h-28 w-full rounded object-cover" />
    </a>
  );
}
