import { useCallback, useState } from "react";
import { Users } from "lucide-react";
import { misAsambleas } from "@/api/asambleas";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { nombreAsamblea, yaPaso } from "@/lib/asamblea";
import { diaDe, horaDe } from "@/lib/fecha";
import type { MiAsamblea } from "@/types/asamblea";
import { AvisosCelular } from "./components/AvisosCelular";
import { DetalleMiAsambleaModal } from "./components/DetalleMiAsambleaModal";

export function AsambleasResidentePage() {
  const [pagina, setPagina] = useState(1);
  const pedir = useCallback((signal: AbortSignal) => misAsambleas({ pagina }, signal), [pagina]);
  const { datos, error, recargar } = useConsulta(pedir);
  const [abierta, setAbierta] = useState<MiAsamblea | null>(null);

  const estado = (a: MiAsamblea) => {
    if (yaPaso(a)) return "Realizada";
    return a.mis_respuestas.length ? "Respondida" : "Sin responder";
  };

  return (
    <>
      <div className="resident-page-heading">
        <h1>Asambleas</h1>
      </div>
      <AvisosCelular />
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      <div className="resident-list">
        {datos?.asambleas.map((a) => (
          <article className="resident-list-item" key={a.id}>
            <span className="resident-list-icon">
              <Users />
            </span>
            <div>
              <h2>{nombreAsamblea(a)}</h2>
              <p>
                {diaDe(a.fecha_hora)} · {horaDe(a.fecha_hora)} · {a.modalidad_asamblea.nombre}
              </p>
              <small>{a.copropiedad.nombre}</small>
            </div>
            <Status>{estado(a)}</Status>
            <Button variant="ghost" size="sm" onClick={() => setAbierta(a)}>
              Ver
            </Button>
          </article>
        ))}
      </div>
      {datos && !datos.asambleas.length && (
        <p className="empty-state">Aún no hay asambleas convocadas.</p>
      )}
      {datos && (
        <Paginacion
          pagina={datos.pagina}
          total={datos.total}
          porPagina={datos.por_pagina}
          onPagina={setPagina}
        />
      )}
      {abierta && (
        <DetalleMiAsambleaModal
          asamblea={abierta}
          onClose={() => setAbierta(null)}
          onCambio={recargar}
        />
      )}
    </>
  );
}
