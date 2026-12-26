import { CalendarDays, FileText, MessageSquare, Users } from "lucide-react";
import torre from "@/assets/access-residential-building.jpg";
import { InstallButton } from "./InstallButton";

const TEMAS = [
  { label: "Zonas comunes", icon: CalendarDays },
  { label: "Solicitudes", icon: MessageSquare },
  { label: "Asambleas", icon: Users },
  { label: "Documentos", icon: FileText },
];

export function Showcase() {
  return (
    <section className="relative -mt-28 px-3 sm:px-5">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-foreground px-6 pb-12 pt-40 text-card sm:px-12">
        <ul className="flex flex-wrap justify-center gap-x-12 gap-y-4 border-b border-card/15 pb-10">
          {TEMAS.map(({ label, icon: Icon }) => (
            <li key={label} className="flex items-center gap-2 text-lg font-medium text-card/70">
              <Icon className="size-5 text-brand" />
              {label}
            </li>
          ))}
        </ul>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-2">
          <img
            src={torre}
            alt="Torre residencial vista desde abajo"
            width={1024}
            height={768}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-3xl object-cover"
          />
          <div>
            <h2 className="text-4xl font-medium leading-tight sm:text-5xl">
              <span className="text-brand">Menos llamadas,</span> más claridad en tu conjunto
            </h2>
            <p className="mt-5 text-sm leading-7 text-card/70">
              Cada reserva y cada solicitud queda registrada con su estado. Sabes si ya la vieron,
              qué te respondieron y cuándo es la próxima asamblea, desde un solo lugar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <InstallButton />
              <a
                href="#funciones"
                className="inline-flex h-12 items-center rounded-xl border border-card/30 px-6 text-sm font-semibold hover:bg-card/10"
              >
                Ver qué incluye
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
