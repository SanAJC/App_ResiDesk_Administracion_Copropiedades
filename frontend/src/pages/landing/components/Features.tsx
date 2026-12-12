import { ArrowUpRight, CalendarDays, MessageSquare, Users } from "lucide-react";
import { Link } from "react-router-dom";

const FUNCIONES = [
  {
    title: "Reserva zonas",
    text: "Mira los turnos libres del salón social, el BBQ o la cancha y pide el tuyo.",
    icon: CalendarDays,
    color: "bg-brand",
  },
  {
    title: "Envía solicitudes",
    text: "Reporta un daño o haz una petición con fotos y sigue su estado.",
    icon: MessageSquare,
    color: "bg-emerald text-card",
  },
  {
    title: "Ve tus asambleas",
    text: "Consulta el orden del día y los documentos, y confirma si vas a asistir.",
    icon: Users,
    color: "bg-orange text-card",
  },
];

export function Features() {
  return (
    <section id="funciones" className="mx-auto max-w-6xl scroll-mt-6 px-5 py-24">
      <h2 className="mx-auto max-w-xl text-center text-4xl font-medium leading-tight">
        Lo que haces en la administración, ahora en la app
      </h2>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {FUNCIONES.map(({ title, text, icon: Icon, color }) => (
          <Link
            key={title}
            to="/acceso"
            className={`group flex min-h-80 flex-col justify-between overflow-hidden rounded-3xl p-7 ${color}`}
          >
            <Icon
              strokeWidth={1}
              className="size-28 self-end transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
            />
            <div className="flex items-end justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6">{text}</p>
              </div>
              <span className="grid size-10 shrink-0 place-items-center rounded-full border border-current">
                <ArrowUpRight className="size-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
