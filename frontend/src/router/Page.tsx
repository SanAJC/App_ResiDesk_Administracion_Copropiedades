import { Suspense } from "react";
import { usePageHead } from "@/lib/page-head";
import type { AppRoute } from "./routes";

export function Page({ element, title, description }: AppRoute) {
  usePageHead({ title, description });
  return <Suspense fallback={<p className="empty-state">Cargando…</p>}>{element}</Suspense>;
}
