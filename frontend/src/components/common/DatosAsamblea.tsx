import { diaDe, horaDe } from "@/lib/fecha";
import { esEnlaceWeb } from "@/lib/asamblea";
import type { Asamblea } from "@/types/asamblea";

type Props = {
  asamblea: Asamblea & { punto_orden_dia: { orden: number; descripcion: string }[] };
};

export function DatosAsamblea({ asamblea }: Props) {
  const { lugar, enlace_virtual: enlace, punto_orden_dia: puntos } = asamblea;

  return (
    <div className="text-sm leading-6">
      <p>
        {diaDe(asamblea.fecha_hora)} a las {horaDe(asamblea.fecha_hora)} ·{" "}
        {asamblea.modalidad_asamblea.nombre}
      </p>
      {lugar && <p>Lugar: {lugar}</p>}
      {enlace && (
        <p className="break-all">
          Enlace:{" "}
          {esEnlaceWeb(enlace) ? (
            <a href={enlace} target="_blank" rel="noreferrer" className="underline">
              {enlace}
            </a>
          ) : (
            enlace
          )}
        </p>
      )}
      <h3 className="font-medium mt-3">Orden del día</h3>
      {puntos.length ? (
        <ol className="list-decimal pl-5">
          {puntos.map((p) => (
            <li key={p.orden}>{p.descripcion}</li>
          ))}
        </ol>
      ) : (
        <p className="text-muted-foreground">Aún no se ha publicado.</p>
      )}
    </div>
  );
}
