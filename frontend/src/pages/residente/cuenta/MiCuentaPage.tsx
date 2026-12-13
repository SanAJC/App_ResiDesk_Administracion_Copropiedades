import { verMiCartera } from "@/api/cartera";
import { useConsulta } from "@/hooks/use-consulta";
import { SaldoDeUnidad } from "./SaldoDeUnidad";

export function MiCuentaPage() {
  const { datos, error } = useConsulta(verMiCartera);

  return (
    <>
      <div className="resident-page-heading">
        <h1>Mi estado de cuenta</h1>
      </div>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.length && (
        <p className="empty-state">
          Todavía no tienes una unidad asignada. Pide a tu administración que te vincule.
        </p>
      )}
      {datos?.map((cuenta) => (
        <SaldoDeUnidad key={cuenta.unidad_id} cuenta={cuenta} />
      ))}
    </>
  );
}
