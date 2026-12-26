import { Download, KeyRound, Smile } from "lucide-react";
import edificio from "@/assets/edificio.webp";

const PASOS = [
  {
    title: "Instala la app",
    text: "Desde el navegador de tu celular, sin buscar en tiendas.",
    icon: Download,
  },
  {
    title: "Crea tu cuenta",
    text: "Con tu correo y tus datos, para vincularte a tu unidad.",
    icon: KeyRound,
  },
  {
    title: "Úsala cuando quieras",
    text: "Reserva, pregunta y consulta desde donde estés.",
    icon: Smile,
  },
];

export function GettingStarted() {
  return (
    <section id="empezar" className="mx-auto max-w-6xl scroll-mt-6 px-5 pb-24">
      <div className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <h2 className="text-4xl font-medium leading-tight sm:text-5xl">Empieza en tres pasos</h2>
          <ol className="mt-8">
            {PASOS.map(({ title, text, icon: Icon }, i) => (
              <li key={title} className="flex gap-4 border-b border-foreground/15 py-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/40">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-semibold">
                    {i + 1}. {title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-brand pt-10">
          <img
            src={edificio}
            alt="Edificio residencial de balcones amarillos"
            loading="lazy"
            className="w-full"
          />
        </div>
      </div>
    </section>
  );
}
