import { ArrowUpRight, Search, ArrowDownToLine } from "lucide-react";
import { money } from "@/lib/residesk";
import { exportCSV } from "@/lib/export-csv";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Status } from "@/components/common/Status";
import { CommunityName } from "@/components/common/CommunityName";
import { Table } from "@/components/common/Table";
import type { debtRows } from "../debt-rows";

export function EstadoCartera({
  rows,
  search,
  onSearch,
  onDetail,
}: {
  rows: typeof debtRows;
  search: string;
  onSearch: (search: string) => void;
  onDetail: (unit: string) => void;
}) {
  return (
    <section className="section-surface">
      <div className="toolbar">
        <div className="search-input">
          <Search />
          <Input
            placeholder="Buscar unidad o propietario…"
            aria-label="Buscar unidad"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
        <Button
          variant="outline"
          onClick={() =>
            exportCSV("cartera.csv", [
              ["Unidad", "Propietario", "Saldo COP", "Días de mora"],
              ...rows.map((r) => [r.unit, r.name, String(r.amount), String(r.days)]),
            ])
          }
        >
          <ArrowDownToLine />
          Exportar
        </Button>
      </div>
      <Table
        headers={["Unidad", "Propietario", "Copropiedad", "Saldo (COP)", "Mora", "Estado", ""]}
      >
        {rows.map((r) => (
          <tr key={r.unit}>
            <td className="font-medium">{r.unit}</td>
            <td>
              {r.name}
              <small className="block text-muted-foreground">{r.doc}</small>
            </td>
            <td>
              <CommunityName id={r.property} />
            </td>
            <td className="font-medium">{money(r.amount)}</td>
            <td>{r.days} días</td>
            <td>
              <Status>{r.days ? "En mora" : "Al día"}</Status>
            </td>
            <td>
              <Button
                size="icon"
                variant="ghost"
                title="Ver estado de cuenta"
                onClick={() => onDetail(r.unit)}
              >
                <ArrowUpRight />
              </Button>
            </td>
          </tr>
        ))}
      </Table>
    </section>
  );
}
