import { money } from "@/lib/residesk";
import { Status } from "@/components/common/Status";

export function MiCuentaPage() {
  return (
    <>
      <div className="resident-page-heading">
        <h1>Mi estado de cuenta</h1>
        <span className="text-muted-foreground text-sm">Unidad T2-504</span>
      </div>
      <section className="resident-balance">
        <div>
          <p className="eyebrow">SALDO PENDIENTE</p>
          <h2>{money(1250000)}</h2>
          <Status>En mora</Status>
        </div>
        <dl>
          <div>
            <dt>Concepto</dt>
            <dd>Cuota de administración</dd>
          </div>
          <div>
            <dt>Fecha de corte</dt>
            <dd>30 noviembre 2026</dd>
          </div>
          <div>
            <dt>Días de mora</dt>
            <dd>60 días</dd>
          </div>
        </dl>
      </section>
      <p className="notice">
        Saldo de ejemplo. Consulta con tu administración los medios y referencias de pago.
      </p>
    </>
  );
}
