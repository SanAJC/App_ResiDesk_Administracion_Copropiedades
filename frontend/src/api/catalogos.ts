import type { TipoDocumento } from "@/types/auth";
import { api } from "./cliente";

export const listarTiposDocumento = (signal?: AbortSignal) =>
  api<TipoDocumento[]>("/catalogos/tipo-documento", { signal });
