import type { Panel } from "@/types/panel";
import { api } from "./cliente";

export const verPanel = (copropiedadId: number | undefined, signal?: AbortSignal) =>
  api<Panel>(copropiedadId ? `/panel?copropiedadId=${copropiedadId}` : "/panel", { signal });
