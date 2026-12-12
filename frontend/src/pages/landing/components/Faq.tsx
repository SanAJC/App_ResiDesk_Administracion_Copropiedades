import { Plus } from "lucide-react";

const PREGUNTAS = [
  {
    question: "¿La busco en la tienda de aplicaciones?",
    answer: "No. Se instala desde el navegador y queda con su ícono en tu pantalla de inicio.",
  },
  {
    question: "¿Quién puede usarla?",
    answer: "Los propietarios y residentes de los conjuntos cuya administración usa ResiDesk.",
  },
  {
    question: "¿Puedo usarla sin instalarla?",
    answer:
      "Sí, puedes entrar desde el navegador. Instalada la abres más rápido, como cualquier otra app.",
  },
  {
    question: "¿Qué pasa con mis datos?",
    answer:
      "Se usan para la gestión de tu copropiedad, de acuerdo con la Ley 1581 de 2012 de protección de datos.",
  },
];

export function Faq() {
  return (
    <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-6 px-5 py-24">
      <h2 className="text-center text-4xl font-medium">Preguntas frecuentes</h2>
      <div className="mt-10">
        {PREGUNTAS.map(({ question, answer }) => (
          <details key={question} className="group border-b border-foreground/15 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {question}
              <Plus className="size-4 shrink-0 transition-transform group-open:rotate-45" />
            </summary>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
