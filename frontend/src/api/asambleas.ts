import type {
  AsambleaDatos,
  AsambleaEnLista,
  DetalleAsamblea,
  DetalleMiAsamblea,
  DocumentoAsamblea,
  MiAsamblea,
  PaginaAsambleas,
} from "@/types/asamblea";
import { api, descargar } from "./cliente";

type Filtro = { pagina?: number; proximas?: boolean };

const consulta = ({ pagina = 1, proximas }: Filtro) =>
  `?pagina=${pagina}${proximas ? "&proximas=true" : ""}`;

const ruta = (copropiedadId: number) => `/copropiedad/${copropiedadId}/asambleas`;

export const listarAsambleas = (copropiedadId: number, filtro: Filtro, signal?: AbortSignal) =>
  api<PaginaAsambleas<AsambleaEnLista>>(`${ruta(copropiedadId)}${consulta(filtro)}`, { signal });

export const verAsamblea = (copropiedadId: number, id: number, signal?: AbortSignal) =>
  api<DetalleAsamblea>(`${ruta(copropiedadId)}/${id}`, { signal });

export const crearAsamblea = (copropiedadId: number, datos: AsambleaDatos) =>
  api<DetalleAsamblea>(ruta(copropiedadId), { metodo: "POST", cuerpo: datos });

export const editarAsamblea = (copropiedadId: number, id: number, datos: AsambleaDatos) =>
  api<DetalleAsamblea>(`${ruta(copropiedadId)}/${id}`, { metodo: "PATCH", cuerpo: datos });

export const borrarAsamblea = (copropiedadId: number, id: number) =>
  api(`${ruta(copropiedadId)}/${id}`, { metodo: "DELETE" });

export const subirDocumento = (copropiedadId: number, id: number, archivo: File) => {
  const cuerpo = new FormData();
  // El nombre va aparte: el del archivo llega al backend sin tildes legibles
  cuerpo.append("nombre", archivo.name.slice(0, 150));
  cuerpo.append("archivo", archivo);
  return api<DocumentoAsamblea>(`${ruta(copropiedadId)}/${id}/documentos`, {
    metodo: "POST",
    cuerpo,
  });
};

export const borrarDocumento = (copropiedadId: number, id: number, documentoId: number) =>
  api(`${ruta(copropiedadId)}/${id}/documentos/${documentoId}`, { metodo: "DELETE" });

export const misAsambleas = (filtro: Filtro, signal?: AbortSignal) =>
  api<PaginaAsambleas<MiAsamblea>>(`/asambleas${consulta(filtro)}`, { signal });

export const verMiAsamblea = (id: number, signal?: AbortSignal) =>
  api<DetalleMiAsamblea>(`/asambleas/${id}`, { signal });

export const confirmarAsistencia = (id: number, unidad_id: number, asistira: boolean) =>
  api(`/asambleas/${id}/asistencia`, { metodo: "PUT", cuerpo: { unidad_id, asistira } });

/** La misma ruta para la administradora y el residente. */
export const verDocumento = (id: number, documentoId: number) =>
  descargar(`/asambleas/${id}/documentos/${documentoId}`);
