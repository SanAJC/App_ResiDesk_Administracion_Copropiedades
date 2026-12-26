import { SectionHeader } from "@/components/common/SectionHeader";
import { diaDe, horaDe } from "@/lib/fecha";
import type { AsambleaProxima } from "@/types/panel";

export function ProximaAsamblea({ asamblea }: { asamblea: AsambleaProxima | null }) {
  return (
    <section className="section-surface mt-1">
      <SectionHeader title="Próxima asamblea" link="Ver asambleas" to="/asambleas" />
      {!asamblea ? (
        <p className="empty-state">No hay asambleas programadas.</p>
      ) : (
        <div className="text-sm">
          <strong>
            Asamblea {asamblea.tipo.toLowerCase()} · {asamblea.copropiedad}
          </strong>
          <p className="text-muted-foreground">
            {diaDe(asamblea.fecha_hora)} a las {horaDe(asamblea.fecha_hora)}
          </p>
          <p className="mt-2">
            Confirmaron {asamblea.asistiran} · No asistirán {asamblea.no_asistiran} · Sin responder{" "}
            {Math.max(0, asamblea.unidades - asamblea.asistiran - asamblea.no_asistiran)} de{" "}
            {asamblea.unidades} unidades
          </p>
        </div>
      )}
    </section>
  );
}
