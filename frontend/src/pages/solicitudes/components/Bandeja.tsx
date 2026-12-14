import { useCallback, useState } from "react";
import { ArrowUpRight, CheckCircle2, Clock, FileText, MessageSquare } from "lucide-react";
import { listarCategoriasSolicitud } from "@/api/catalogos";
import { verBandeja } from "@/api/solicitudes";
import { Paginacion } from "@/components/common/Paginacion";
import { Stats } from "@/components/common/Stats";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe } from "@/lib/fecha";
import { ESTADOS_SOLICITUD, nombreCompleto } from "@/lib/solicitud";
import type { EstadoSolicitud, FiltroSolicitudes, Solicitud } from "@/types/solicitud";
import { DetalleSolicitudModal } from "./DetalleSolicitudModal";

export function Bandeja({ copropiedadId }: { copropiedadId: number | undefined }) {
  const [filtro, setFiltro] = useState<FiltroSolicitudes>({ pagina: 1, copropiedadId });
  const pedir = useCallback((signal: AbortSignal) => verBandeja(filtro, signal), [filtro]);
  const { datos, error, recargar } = useConsulta(pedir);
  const categorias = useConsulta(listarCategoriasSolicitud);
  const [abierta, setAbierta] = useState<Solicitud | null>(null);

  const contar = (estado: EstadoSolicitud) => (datos ? String(datos.estados[estado]) : "–");

  return (
    <>
      <Stats
        items={[
          {
            label: "Radicadas",
            value: contar("RADICADA"),
            note: "Sin ver",
            icon: MessageSquare,
          },
          { label: "En gestión", value: contar("EN_GESTION"), note: "Por responder", icon: Clock },
          {
            label: "Respondidas",
            value: contar("RESPONDIDA"),
            note: "Por cerrar",
            icon: CheckCircle2,
          },
          { label: "Cerradas", value: contar("CERRADA"), note: "En el historial", icon: FileText },
        ]}
      />
      <section className="section-surface">
        <div className="toolbar flex-wrap">
          <h2>Bandeja de solicitudes</h2>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Categoría"
              className="form-select w-auto"
              value={filtro.categoriaId ?? ""}
              onChange={(e) =>
                setFiltro({
                  ...filtro,
                  categoriaId: Number(e.target.value) || undefined,
                  pagina: 1,
                })
              }
            >
              <option value="">Todas las categorías</option>
              {categorias.datos?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
            <select
              aria-label="Estado de solicitud"
              className="form-select w-auto"
              value={filtro.estado ?? ""}
              onChange={(e) =>
                setFiltro({
                  ...filtro,
                  estado: (e.target.value || undefined) as EstadoSolicitud | undefined,
                  pagina: 1,
                })
              }
            >
              <option value="">Todos los estados</option>
              {Object.entries(ESTADOS_SOLICITUD).map(([valor, texto]) => (
                <option key={valor} value={valor}>
                  {texto}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && <p className="empty-state">{error}</p>}
        {!datos && !error && <p className="empty-state">Cargando…</p>}
        {datos && !datos.solicitudes.length && <p className="empty-state">No hay solicitudes.</p>}
        {!!datos?.solicitudes.length && (
          <Table
            headers={["Radicado / asunto", "Categoría", "Copropiedad", "Unidad", "Estado", ""]}
          >
            {datos.solicitudes.map((s) => (
              <tr key={s.id}>
                <td>
                  <strong>{s.asunto}</strong>
                  <small className="block text-muted-foreground">
                    {s.radicado} · {diaDe(s.creado_en)}
                  </small>
                </td>
                <td>{s.categoria.nombre}</td>
                <td>{s.unidad.copropiedad.nombre}</td>
                <td>
                  {s.unidad.codigo}
                  <small className="block text-muted-foreground">
                    {s.persona && nombreCompleto(s.persona)}
                  </small>
                </td>
                <td>
                  <Status>{ESTADOS_SOLICITUD[s.estado]}</Status>
                </td>
                <td>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Abrir solicitud"
                    aria-label={`Abrir ${s.radicado}`}
                    onClick={() => setAbierta(s)}
                  >
                    <ArrowUpRight />
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        )}
        {datos && (
          <Paginacion
            pagina={datos.pagina}
            total={datos.total}
            porPagina={datos.por_pagina}
            onPagina={(pagina) => setFiltro({ ...filtro, pagina })}
          />
        )}
      </section>
      {abierta && (
        <DetalleSolicitudModal
          solicitud={abierta}
          onClose={() => setAbierta(null)}
          onCambio={recargar}
        />
      )}
    </>
  );
}
