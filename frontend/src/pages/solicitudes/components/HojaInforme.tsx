import { Table } from "@/components/common/Table";
import { diaDe } from "@/lib/fecha";
import { ESTADOS_SOLICITUD } from "@/lib/solicitud";
import type { EstadoSolicitud, InformeSolicitudes } from "@/types/solicitud";

const nombreMes = (mes: string) =>
  new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${mes}-01T00:00:00Z`),
  );

export function HojaInforme({ informe }: { informe: InformeSolicitudes }) {
  const { copropiedad, resumen } = informe;
  const horas = resumen.promedio_horas_cierre;

  return (
    <article className="section-surface hoja-informe">
      <header className="flex items-center gap-4 mb-4">
        {copropiedad.logo_url && (
          <img src={copropiedad.logo_url} alt="" className="h-14 w-14 object-contain" />
        )}
        <div>
          <h2 className="text-lg font-medium">{copropiedad.nombre}</h2>
          <p className="text-xs text-muted-foreground">NIT {copropiedad.nit}</p>
          <p className="text-sm">Informe de solicitudes · {nombreMes(informe.mes)}</p>
        </div>
      </header>
      <p className="text-sm mb-3">
        Recibidas: <strong>{resumen.recibidas}</strong> · Cerradas:{" "}
        <strong>{resumen.cerradas}</strong> · Abiertas: <strong>{resumen.abiertas}</strong> ·
        Promedio de cierre: <strong>{horas === null ? "sin cierres" : `${horas} horas`}</strong>
      </p>
      {!informe.solicitudes.length ? (
        <p className="empty-state">No se recibieron solicitudes este mes.</p>
      ) : (
        <>
          <p className="text-sm mb-1">
            <strong>Por categoría:</strong>{" "}
            {Object.entries(informe.por_categoria)
              .map(([categoria, total]) => `${categoria} ${total}`)
              .join(" · ")}
          </p>
          <p className="text-sm mb-4">
            <strong>Por estado:</strong>{" "}
            {Object.entries(informe.por_estado)
              .map(([estado, total]) => `${ESTADOS_SOLICITUD[estado as EstadoSolicitud]} ${total}`)
              .join(" · ")}
          </p>
          <Table headers={["Radicado", "Fecha", "Unidad", "Categoría", "Estado", "Cierre"]}>
            {informe.solicitudes.map((s) => (
              <tr key={s.radicado}>
                <td>{s.radicado}</td>
                <td>{diaDe(s.creado_en)}</td>
                <td>{s.unidad}</td>
                <td>{s.categoria}</td>
                <td>{ESTADOS_SOLICITUD[s.estado]}</td>
                <td>{s.cerrado_en ? diaDe(s.cerrado_en) : "—"}</td>
              </tr>
            ))}
          </Table>
          <p className="text-xs text-muted-foreground mt-3">
            El estado de cada solicitud es el del día en que se genera el informe.
          </p>
        </>
      )}
    </article>
  );
}
