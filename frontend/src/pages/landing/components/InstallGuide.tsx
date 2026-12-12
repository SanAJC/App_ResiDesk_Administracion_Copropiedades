import { InstallButton } from "./InstallButton";

const GUIAS = [
  {
    system: "Android",
    steps: [
      "Abre esta página en Chrome.",
      "Toca el botón Instalar la app. Si no aparece el aviso, abre el menú de tres puntos.",
      "Elige Instalar aplicación o Añadir a pantalla de inicio y confirma.",
    ],
  },
  {
    system: "iPhone",
    steps: [
      "Abre esta página en Safari.",
      "Toca el botón Compartir (el cuadro con la flecha hacia arriba).",
      "Elige Añadir a pantalla de inicio y toca Añadir.",
    ],
  },
];

export function InstallGuide() {
  return (
    <section id="instalar" className="scroll-mt-6 bg-panel px-5 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-md text-4xl font-medium leading-tight">
            Instálala en menos de un minuto
          </h2>
          <InstallButton />
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {GUIAS.map(({ system, steps }) => (
            <article key={system} className="rounded-3xl bg-card p-8">
              <h3 className="text-2xl font-semibold">En {system}</h3>
              <ol className="mt-6 space-y-4">
                {steps.map((step, i) => (
                  <li key={step} className="flex gap-4 text-sm leading-6">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground text-xs text-card">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
