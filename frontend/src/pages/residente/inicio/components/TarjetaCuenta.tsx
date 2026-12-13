import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Wallet } from "lucide-react";
import { verMiCartera } from "@/api/cartera";
import { Status } from "@/components/common/Status";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { estadoSaldo, fechaCorta } from "@/lib/cartera";
import { money } from "@/lib/residesk";

export function TarjetaCuenta() {
  const { datos, error } = useConsulta(verMiCartera);

  return (
    <section className="resident-overview">
      <div className="resident-section-heading">
        <Wallet />
        <h2>Tu estado de cuenta</h2>
      </div>
      {error && <p>{error}</p>}
      {!datos && !error && <p>Cargando…</p>}
      {datos && !datos.length && <p>Todavía no tienes una unidad asignada.</p>}
      {datos?.map((cuenta) =>
        cuenta.fecha_corte ? (
          <Fragment key={cuenta.unidad_id}>
            <Status>{estadoSaldo(cuenta.total, cuenta.dias_mora)}</Status>
            <h3>{money(Math.abs(cuenta.total))}</h3>
            <p>
              {cuenta.total < 0 ? "Saldo a favor" : "Saldo pendiente"} · Unidad {cuenta.codigo} ·
              Corte {fechaCorta(cuenta.fecha_corte)}
              {cuenta.desactualizada && " (desactualizado)"}
            </p>
          </Fragment>
        ) : (
          <p key={cuenta.unidad_id}>Unidad {cuenta.codigo}: aún no hay cartera publicada.</p>
        ),
      )}
      <Button variant="link" asChild>
        <Link to="/residente/cuenta">
          Consultar cuenta
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
