import { useCallback, useState } from "react";
import { MessageSquare, Plus } from "lucide-react";
import { misSolicitudes } from "@/api/solicitudes";
import { Modal } from "@/components/common/Modal";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { diaDe } from "@/lib/fecha";
import { ESTADOS_SOLICITUD } from "@/lib/solicitud";
import type { EstadoSolicitud, FiltroSolicitudes, Solicitud } from "@/types/solicitud";
import { DetalleMiSolicitud } from "./components/DetalleMiSolicitud";
import { NuevaSolicitud } from "./components/NuevaSolicitud";

export function MisSolicitudesPage() {
  const [filtro, setFiltro] = useState<FiltroSolicitudes>({ pagina: 1 });
  const pedir = useCallback((signal: AbortSignal) => misSolicitudes(filtro, signal), [filtro]);
  const { datos, error, recargar } = useConsulta(pedir);
  const [nueva, setNueva] = useState(false);
  const [abierta, setAbierta] = useState<Solicitud | null>(null);

  return (
    <>
      <div className="resident-page-heading">
        <h1>Mis solicitudes</h1>
        <Button onClick={() => setNueva(true)}>
          <Plus />
          Nueva solicitud
        </Button>
      </div>
      <select
        aria-label="Estado de solicitud"
        className="form-select w-auto mb-3"
        value={filtro.estado ?? ""}
        onChange={(e) =>
          setFiltro({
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
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      <div className="resident-list">
        {datos?.solicitudes.map((s) => (
          <article className="resident-list-item" key={s.id}>
            <span className="resident-list-icon">
              <MessageSquare />
            </span>
            <div>
              <h2>{s.asunto}</h2>
              <p>
                {s.categoria.nombre} · Unidad {s.unidad.codigo}
              </p>
              <small>
                {s.radicado} · {diaDe(s.creado_en)}
              </small>
            </div>
            <Status>{ESTADOS_SOLICITUD[s.estado]}</Status>
            <Button variant="ghost" size="sm" onClick={() => setAbierta(s)}>
              Ver
            </Button>
          </article>
        ))}
      </div>
      {datos && !datos.solicitudes.length && (
        <p className="empty-state">
          {filtro.estado ? "No hay solicitudes con este estado." : "Aún no tienes solicitudes."}
        </p>
      )}
      {datos && (
        <Paginacion
          pagina={datos.pagina}
          total={datos.total}
          porPagina={datos.por_pagina}
          onPagina={(pagina) => setFiltro({ ...filtro, pagina })}
        />
      )}
      {nueva && (
        <Modal
          title="Nueva solicitud"
          description="Le llega a la administración de tu copropiedad"
          open
          onClose={() => setNueva(false)}
        >
          <NuevaSolicitud
            onCreada={() => {
              setNueva(false);
              setFiltro({ pagina: 1 });
            }}
          />
        </Modal>
      )}
      {abierta && (
        <DetalleMiSolicitud
          solicitud={abierta}
          onClose={() => setAbierta(null)}
          onCambio={recargar}
        />
      )}
    </>
  );
}
