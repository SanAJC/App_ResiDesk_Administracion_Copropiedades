import { ArrowUpRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Status } from "@/components/common/Status";
import building from "@/assets/edificio.webp";
import type { Copropiedad } from "@/types/copropiedad";

export function CopropiedadCard({
  copropiedad,
  onAdministrar,
}: {
  copropiedad: Copropiedad;
  onAdministrar: () => void;
}) {
  const { nombre, direccion, ciudad, logo_url, activa } = copropiedad;
  return (
    <article className="community-card">
      <img
        src={logo_url ?? building}
        alt={logo_url ? `Logo de ${nombre}` : ""}
        loading="lazy"
        className={logo_url ? "!object-contain bg-card p-4" : ""}
      />
      <div className="p-5">
        <div className="flex items-center justify-between">
          <p className="eyebrow">{ciudad.nombre}</p>
          <Status>{activa ? "Activa" : "Inactiva"}</Status>
        </div>
        <h2 className="text-xl mt-3">{nombre}</h2>
        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
          <MapPin className="size-3" />
          {direccion}
        </p>
        <div className="flex gap-7 my-4">
          <div>
            <strong className="text-2xl">{copropiedad.numero_unidades}</strong>
            <p className="text-xs text-muted-foreground">Unidades</p>
          </div>
          <div>
            <strong className="font-mono text-lg">{copropiedad.codigo_registro}</strong>
            <p className="text-xs text-muted-foreground">Código de registro</p>
          </div>
        </div>
        <Button variant="outline" className="w-full justify-between" onClick={onAdministrar}>
          Administrar
          <ArrowUpRight />
        </Button>
      </div>
    </article>
  );
}
