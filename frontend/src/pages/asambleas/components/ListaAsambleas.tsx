import { useCallback, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { crearAsamblea, listarAsambleas } from "@/api/asambleas";
import { Modal } from "@/components/common/Modal";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { nombreAsamblea, yaPaso } from "@/lib/asamblea";
import { diaDe, horaDe } from "@/lib/fecha";
import { AsambleaFormulario } from "./AsambleaFormulario";
import { DetalleAsambleaModal } from "./DetalleAsambleaModal";

type Props = {
  copropiedadId: number;
  nueva: boolean;
  onCerrarNueva: () => void;
};

export function ListaAsambleas({ copropiedadId, nueva, onCerrarNueva }: Props) {
  const [filtro, setFiltro] = useState({ pagina: 1, proximas: false });
  const pedir = useCallback(
    (signal: AbortSignal) => listarAsambleas(copropiedadId, filtro, signal),
    [copropiedadId, filtro],
  );
  const { datos, error, recargar } = useConsulta(pedir);
  const [abierta, setAbierta] = useState<number | null>(null);

  return (
    <section className="section-surface">
      <div className="toolbar flex-wrap">
        <h2>Asambleas</h2>
        <select
          aria-label="Cuáles mostrar"
          className="form-select w-auto"
          value={filtro.proximas ? "proximas" : ""}
          onChange={(e) => setFiltro({ pagina: 1, proximas: e.target.value === "proximas" })}
        >
          <option value="">Todas</option>
          <option value="proximas">Solo próximas</option>
        </select>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.asambleas.length && <p className="empty-state">No hay asambleas.</p>}
      {!!datos?.asambleas.length && (
        <Table
          headers={["Asamblea", "Fecha", "Modalidad", "Documentos", "Respuestas", "Estado", ""]}
        >
          {datos.asambleas.map((a) => (
            <tr key={a.id}>
              <td>
                <strong>{nombreAsamblea(a)}</strong>
                <small className="block text-muted-foreground">
                  {a.puntos} puntos en el orden del día
                </small>
              </td>
              <td>
                {diaDe(a.fecha_hora)}
                <small className="block text-muted-foreground">{horaDe(a.fecha_hora)}</small>
              </td>
              <td>{a.modalidad_asamblea.nombre}</td>
              <td>{a.documentos}</td>
              <td>{a.respuestas}</td>
              <td>
                <Status>{yaPaso(a) ? "Realizada" : "Programada"}</Status>
              </td>
              <td>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Abrir asamblea"
                  aria-label="Abrir asamblea"
                  onClick={() => setAbierta(a.id)}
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
      {nueva && (
        <Modal
          title="Nueva asamblea"
          description="Los documentos se agregan después de crearla"
          open
          onClose={onCerrarNueva}
        >
          <AsambleaFormulario
            onGuardar={async (cambios) => {
              const creada = await crearAsamblea(copropiedadId, cambios);
              toast.success("Asamblea creada");
              onCerrarNueva();
              setAbierta(creada.id);
              recargar();
            }}
          />
        </Modal>
      )}
      {abierta !== null && (
        <DetalleAsambleaModal
          copropiedadId={copropiedadId}
          id={abierta}
          onClose={() => setAbierta(null)}
          onCambio={recargar}
        />
      )}
    </section>
  );
}
