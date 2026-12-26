import { ArrowUpRight, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { misSolicitudes } from "@/api/solicitudes";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";

const contarAbiertas = async (signal: AbortSignal) => {
  const [todas, cerradas] = await Promise.all([
    misSolicitudes({}, signal),
    misSolicitudes({ estado: "CERRADA" }, signal),
  ]);
  return todas.total - cerradas.total;
};

export function TarjetaSolicitudes() {
  const { datos, error } = useConsulta(contarAbiertas);

  return (
    <section className="resident-contact">
      <div>
        <MessageSquare />
        <div>
          <h2>¿Algo necesita atención?</h2>
          <p>
            {error ||
              (datos === null
                ? "Cargando…"
                : `${datos} ${datos === 1 ? "solicitud abierta" : "solicitudes abiertas"} con tu administración`)}
          </p>
        </div>
      </div>
      <Button variant="outline" asChild>
        <Link to="/residente/solicitudes">
          Mis solicitudes
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
