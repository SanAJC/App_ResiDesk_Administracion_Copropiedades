import { useCallback, useState } from "react";
import { toast } from "sonner";
import { cancelarReserva, listarReservas, resolverReserva } from "@/api/reservas";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { Paginacion } from "@/components/common/Paginacion";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { useConsulta } from "@/hooks/use-consulta";
import { turnoDe } from "@/lib/fecha";
import { ESTADOS_RESERVA, porVenir, sePuedeCancelar } from "@/lib/reserva";
import { money } from "@/lib/residesk";
import type { EstadoReserva, FiltroReservas, Zona } from "@/types/reserva";

type Props = {
  copropiedadId: number;
  zonas: Zona[];
  onCambio: () => void;
};

export function SolicitudesReserva({ copropiedadId, zonas, onCambio }: Props) {
  const [filtro, setFiltro] = useState<FiltroReservas>({ pagina: 1 });
  const pedir = useCallback(
    (signal: AbortSignal) => listarReservas(copropiedadId, filtro, signal),
    [copropiedadId, filtro],
  );
  const { datos, error, recargar } = useConsulta(pedir);

  const hacer = async (accion: () => Promise<unknown>, hecho: string) => {
    await accion();
    toast.success(hecho);
    recargar();
    onCambio();
  };

  return (
    <section className="section-surface">
      <div className="toolbar flex-wrap">
        <h2>Solicitudes de reserva</h2>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Zona"
            className="form-select w-auto"
            value={filtro.zonaId ?? ""}
            onChange={(e) =>
              setFiltro({ ...filtro, zonaId: Number(e.target.value) || undefined, pagina: 1 })
            }
          >
            <option value="">Todas las zonas</option>
            {zonas.map((z) => (
              <option key={z.id} value={z.id}>
                {z.nombre}
              </option>
            ))}
          </select>
          <select
            aria-label="Estado de reserva"
            className="form-select w-auto"
            value={filtro.estado ?? ""}
            onChange={(e) =>
              setFiltro({
                ...filtro,
                estado: (e.target.value || undefined) as EstadoReserva | undefined,
                pagina: 1,
              })
            }
          >
            <option value="">Todos los estados</option>
            {Object.entries(ESTADOS_RESERVA).map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.reservas.length && <p className="empty-state">No hay reservas.</p>}
      {!!datos?.reservas.length && (
        <Table headers={["Zona", "Unidad", "Turno", "Valor", "Estado", "Acciones"]}>
          {datos.reservas.map((r) => (
            <tr key={r.id}>
              <td>
                <strong>{r.zona_comun.nombre}</strong>
              </td>
              <td>
                {r.unidad.codigo}
                <small className="block text-muted-foreground">
                  {r.persona && `${r.persona.nombres} ${r.persona.apellidos}`}
                </small>
              </td>
              <td>{turnoDe(r)}</td>
              <td>{r.valor_reserva ? money(r.valor_reserva) : "Sin costo"}</td>
              <td>
                <Status>{ESTADOS_RESERVA[r.estado]}</Status>
              </td>
              <td>
                <div className="flex gap-1">
                  {r.estado === "PENDIENTE" && porVenir(r) && (
                    <>
                      <BotonConfirmar
                        texto="Aprobar"
                        onConfirmar={() =>
                          hacer(
                            () => resolverReserva(copropiedadId, r.id, "aprobar"),
                            "Reserva aprobada",
                          )
                        }
                      />
                      <BotonConfirmar
                        texto="Rechazar"
                        onConfirmar={() =>
                          hacer(
                            () => resolverReserva(copropiedadId, r.id, "rechazar"),
                            "Reserva rechazada",
                          )
                        }
                      />
                    </>
                  )}
                  {sePuedeCancelar(r) && (
                    <BotonConfirmar
                      texto="Cancelar"
                      onConfirmar={() => hacer(() => cancelarReserva(r.id), "Reserva cancelada")}
                    />
                  )}
                </div>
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
  );
}
