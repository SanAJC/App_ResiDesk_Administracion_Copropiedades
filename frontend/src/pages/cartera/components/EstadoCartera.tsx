import { useCallback, useState } from "react";
import {
  ArrowDownToLine,
  ArrowUpRight,
  Building2,
  Clock,
  Search,
  Upload,
  Wallet,
} from "lucide-react";
import { verEstado } from "@/api/cartera";
import { Stats } from "@/components/common/Stats";
import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import { estadoSaldo, fechaCorta } from "@/lib/cartera";
import { exportCSV } from "@/lib/export-csv";
import { money } from "@/lib/residesk";
import type { SaldoUnidad } from "@/types/cartera";
import { EstadoCuentaModal } from "./EstadoCuentaModal";

export function EstadoCartera({ copropiedadId }: { copropiedadId: number }) {
  const pedir = useCallback(
    (signal: AbortSignal) => verEstado(copropiedadId, signal),
    [copropiedadId],
  );
  const { datos, error } = useConsulta(pedir);
  const [buscar, setBuscar] = useState("");
  const [detalle, setDetalle] = useState<SaldoUnidad | null>(null);

  if (error) return <p className="empty-state">{error}</p>;
  if (!datos) return <p className="empty-state">Cargando…</p>;
  if (!datos.fecha_corte)
    return <p className="empty-state">Todavía no hay una cartera confirmada.</p>;

  const corte = datos.fecha_corte;
  const enMora = datos.unidades.filter((u) => u.total > 0 && u.dias_mora > 0);
  const texto = buscar.trim().toLowerCase();
  const visibles = datos.unidades.filter((u) =>
    `${u.codigo} ${u.contacto?.nombre ?? ""} ${u.contacto?.documento ?? ""}`
      .toLowerCase()
      .includes(texto),
  );

  return (
    <>
      <Stats
        items={[
          {
            label: "Saldo por cobrar",
            value: money(datos.unidades.reduce((s, u) => s + Math.max(0, u.total), 0)),
            note: "Unidades con deuda · COP",
            icon: Wallet,
          },
          {
            label: "Unidades en mora",
            value: String(enMora.length),
            note: `De ${datos.unidades.length} unidades`,
            icon: Building2,
          },
          {
            label: "Mora máxima",
            value: `${Math.max(0, ...enMora.map((u) => u.dias_mora))} días`,
            note: "Según el archivo cargado",
            icon: Clock,
          },
          {
            label: "Fecha de corte",
            value: fechaCorta(corte),
            note: datos.desactualizada ? "Desactualizada" : "Cartera vigente",
            icon: Upload,
          },
        ]}
      />
      {datos.desactualizada && (
        <p className="notice">
          La última cartera tiene más de 35 días. Carga una nueva antes de cobrar.
        </p>
      )}
      <section className="section-surface">
        <div className="toolbar">
          <div className="search-input">
            <Search />
            <Input
              placeholder="Buscar unidad, contacto o documento…"
              aria-label="Buscar unidad"
              value={buscar}
              onChange={(e) => setBuscar(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            onClick={() =>
              exportCSV(`cartera-${corte}.csv`, [
                ["Unidad", "Contacto principal", "Documento", "Saldo COP", "Días de mora"],
                ...visibles.map((u) => [
                  u.codigo,
                  u.contacto?.nombre ?? "",
                  u.contacto?.documento ?? "",
                  String(u.total),
                  String(u.dias_mora),
                ]),
              ])
            }
          >
            <ArrowDownToLine />
            Exportar
          </Button>
        </div>
        <Table headers={["Unidad", "Contacto principal", "Saldo (COP)", "Mora", "Estado", ""]}>
          {visibles.map((u) => (
            <tr key={u.unidad_id}>
              <td className="font-medium">{u.codigo}</td>
              <td>
                {u.contacto?.nombre ?? "Sin asignar"}
                <small className="block text-muted-foreground">{u.contacto?.documento}</small>
              </td>
              <td className="font-medium">{money(u.total)}</td>
              <td>{u.dias_mora} días</td>
              <td>
                <Status>{estadoSaldo(u.total, u.dias_mora)}</Status>
              </td>
              <td>
                <Button
                  size="icon"
                  variant="ghost"
                  title="Ver estado de cuenta"
                  onClick={() => setDetalle(u)}
                >
                  <ArrowUpRight />
                </Button>
              </td>
            </tr>
          ))}
        </Table>
        {!visibles.length && <p className="empty-state">No hay unidades.</p>}
      </section>
      {detalle && (
        <EstadoCuentaModal
          copropiedadId={copropiedadId}
          unidad={detalle}
          onClose={() => setDetalle(null)}
        />
      )}
    </>
  );
}
