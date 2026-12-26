import { FotoPrivada } from "@/components/common/FotoPrivada";
import type { Adjunto } from "@/types/solicitud";

export function FotosSolicitud({
  solicitudId,
  adjuntos,
}: {
  solicitudId: number;
  adjuntos: Adjunto[];
}) {
  if (!adjuntos.length) return null;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {adjuntos.map((a) => (
        <FotoPrivada key={a.id} solicitudId={solicitudId} adjunto={a} />
      ))}
    </div>
  );
}
