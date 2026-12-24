import type { ReactNode } from "react";

export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-3 leading-relaxed">
      <h2 className="text-xl font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}
