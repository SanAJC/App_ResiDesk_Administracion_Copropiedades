import type { TipoDocumento } from "@/types/auth";
import type { Opcion } from "@/types/catalogo";
import type { Ciudad } from "@/types/copropiedad";
import { api } from "./cliente";

export const listarTiposDocumento = (signal?: AbortSignal) =>
  api<TipoDocumento[]>("/catalogos/tipo-documento", { signal });

export const listarCiudades = (signal?: AbortSignal) =>
  api<Ciudad[]>("/catalogos/ciudad", { signal });

export const listarTiposUnidad = (signal?: AbortSignal) =>
  api<Opcion[]>("/catalogos/tipo-unidad", { signal });

export const listarTiposVinculo = (signal?: AbortSignal) =>
  api<Opcion[]>("/catalogos/tipo-vinculo", { signal });

export const listarCategoriasSolicitud = (signal?: AbortSignal) =>
  api<Opcion[]>("/catalogos/categoria-solicitud", { signal });
