import type { TipoDocumento } from "@/types/auth";
import type { Opcion } from "@/types/catalogo";
import type { Ciudad } from "@/types/copropiedad";
import { api } from "./cliente";

// Los catálogos casi no cambian: se piden una vez por carga de la página y se comparten.
// La petición no lleva `signal`: la comparten varios componentes y uno no debe cancelarla.
const guardados = new Map<string, Promise<unknown>>();

function catalogo<T>(ruta: string) {
  let pedido = guardados.get(ruta) as Promise<T> | undefined;
  if (!pedido) {
    pedido = api<T>(ruta);
    guardados.set(ruta, pedido);
    // Si falla no se guarda: el próximo intento vuelve a pedirlo
    pedido.catch(() => guardados.delete(ruta));
  }
  return pedido;
}

export const listarTiposDocumento = () => catalogo<TipoDocumento[]>("/catalogos/tipo-documento");

export const listarCiudades = () => catalogo<Ciudad[]>("/catalogos/ciudad");

export const listarTiposUnidad = () => catalogo<Opcion[]>("/catalogos/tipo-unidad");

export const listarTiposVinculo = () => catalogo<Opcion[]>("/catalogos/tipo-vinculo");

export const listarCategoriasSolicitud = () =>
  catalogo<Opcion[]>("/catalogos/categoria-solicitud");
