import { ArrowUpRight, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { misAsambleas } from "@/api/asambleas";
import { Button } from "@/components/ui/button";
import { useConsulta } from "@/hooks/use-consulta";
import { nombreAsamblea, proximaAsamblea } from "@/lib/asamblea";
import { diaDe, horaDe } from "@/lib/fecha";

const proxima = async (signal: AbortSignal) => ({
  asamblea: await proximaAsamblea((pagina) => misAsambleas({ pagina, proximas: true }, signal)),
});

/** Solo aparece cuando hay una asamblea por venir. */
export function TarjetaAsamblea() {
  const { datos } = useConsulta(proxima);
  const asamblea = datos?.asamblea;
  if (!asamblea) return null;

  return (
    <section className="resident-contact">
      <div>
        <Users />
        <div>
          <h2>Próxima: {nombreAsamblea(asamblea).toLowerCase()}</h2>
          <p>
            {diaDe(asamblea.fecha_hora)} a las {horaDe(asamblea.fecha_hora)}
            {!asamblea.mis_respuestas.length && " · Confirma tu asistencia"}
          </p>
        </div>
      </div>
      <Button variant="outline" asChild>
        <Link to="/residente/asambleas">
          Ver asambleas
          <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
