import { useState } from "react";
import { Building2, Wallet, Upload, Clock } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { money } from "@/lib/residesk";
import { Button } from "@/components/ui/button";
import { PageTitle } from "@/components/common/PageTitle";
import { Stats } from "@/components/common/Stats";
import { debtRows } from "./debt-rows";
import { CargarArchivo } from "./components/CargarArchivo";
import { EstadoCartera } from "./components/EstadoCartera";
import { EstadoCuentaModal } from "./components/EstadoCuentaModal";
import { HistorialCargas } from "./components/HistorialCargas";

export function CarteraPage() {
  const { property } = useDemo();
  const [tab, setTab] = useState("Estado de cartera");
  const [search, setSearch] = useState("");
  const [file, setFile] = useState("");
  const [detail, setDetail] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const rows = debtRows.filter(
    (r) =>
      (property === "all" || r.property === property) &&
      `${r.unit} ${r.name}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageTitle
        title="Cartera"
        subtitle="Saldos por unidad e historial de tus cargas mensuales."
        action={
          <Button onClick={() => setTab("Cargar archivo")}>
            <Upload />
            Cargar cartera
          </Button>
        }
      />
      <Stats
        items={[
          {
            label: "Saldo de las unidades visibles",
            value: money(rows.reduce((s, r) => s + r.amount, 0)),
            note: "Valores de ejemplo · COP",
            icon: Wallet,
          },
          {
            label: "Unidades en mora",
            value: String(rows.filter((r) => r.days > 0).length),
            note: "Sobre la muestra de unidades",
            icon: Building2,
          },
          {
            label: "Mora máxima",
            value: `${Math.max(0, ...rows.map((r) => r.days))} días`,
            note: "Desde el vencimiento",
            icon: Clock,
          },
          {
            label: "Última carga",
            value: "20 nov.",
            note: "Corte 30 de noviembre de 2026",
            icon: Upload,
          },
        ]}
      />
      <div className="tabs-row">
        {["Estado de cartera", "Cargar archivo", "Historial de cargas"].map((t) => (
          <Button
            variant="ghost"
            key={t}
            onClick={() => setTab(t)}
            className={t === tab ? "tab-active" : ""}
          >
            {t}
          </Button>
        ))}
      </div>
      {tab === "Estado de cartera" && (
        <EstadoCartera rows={rows} search={search} onSearch={setSearch} onDetail={setDetail} />
      )}
      {tab === "Cargar archivo" && (
        <CargarArchivo
          file={file}
          confirmed={confirmed}
          onFile={(name) => {
            setFile(name);
            setConfirmed(false);
          }}
          onConfirm={() => setConfirmed(true)}
        />
      )}
      {tab === "Historial de cargas" && <HistorialCargas />}
      <EstadoCuentaModal detail={detail} onClose={() => setDetail(null)} />
    </>
  );
}
