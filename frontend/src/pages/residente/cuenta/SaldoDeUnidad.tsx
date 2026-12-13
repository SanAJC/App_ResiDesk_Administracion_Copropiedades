import { Status } from "@/components/common/Status";
import { estadoSaldo, fechaCorta } from "@/lib/cartera";
import { money } from "@/lib/residesk";
import type { MiCuenta } from "@/types/cartera";

export function SaldoDeUnidad({ cuenta }: { cuenta: MiCuenta }) {
  const titulo = (
    <p className="text-sm text-muted-foreground">
      {cuenta.copropiedad} · Unidad {cuenta.codigo}
    </p>
  );

  if (!cuenta.fecha_corte) {
    return (
      <div className="mb-6">
        {titulo}
        <p className="empty-state">Tu administración aún no ha publicado la cartera.</p>
      </div>
    );
  }

  return (
    <div className="mb-6">
      {titulo}
      <section className="resident-balance">
        <div>
          <p className="eyebrow">{cuenta.total < 0 ? "SALDO A FAVOR" : "SALDO PENDIENTE"}</p>
          <h2>{money(Math.abs(cuenta.total))}</h2>
          <Status>{estadoSaldo(cuenta.total, cuenta.dias_mora)}</Status>
        </div>
        <dl>
          {cuenta.conceptos.map((c) => (
            <div key={c.concepto}>
              <dt>{c.concepto}</dt>
              <dd>{money(c.valor)}</dd>
            </div>
          ))}
          <div>
            <dt>Fecha de corte</dt>
            <dd>{fechaCorta(cuenta.fecha_corte)}</dd>
          </div>
          <div>
            <dt>Días de mora</dt>
            <dd>{cuenta.dias_mora} días</dd>
          </div>
        </dl>
      </section>
      <p className="notice">
        {cuenta.desactualizada && "Este corte tiene más de 35 días y puede no reflejar tus pagos. "}
        Consulta con tu administración los medios y referencias de pago.
      </p>
    </div>
  );
}
