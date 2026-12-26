import { agregarNota } from "@/api/solicitudes";
import { diaDe, horaDe } from "@/lib/fecha";
import { nombreCompleto } from "@/lib/solicitud";
import type { DetalleSolicitudAdmin } from "@/types/solicitud";
import { FormularioTexto } from "./FormularioTexto";

export function NotasSolicitud({
  solicitud,
  onNota,
}: {
  solicitud: DetalleSolicitudAdmin;
  onNota: () => void;
}) {
  const abierta = solicitud.estado !== "CERRADA";
  if (!abierta && !solicitud.notas.length) return null;

  return (
    <section className="border-t pt-3">
      <h3 className="text-sm font-medium mb-2">Notas internas (el residente no las ve)</h3>
      {solicitud.notas.map((n) => (
        <div className="notice flex-col" key={n.id}>
          <p className="whitespace-pre-wrap">{n.mensaje}</p>
          <small className="text-muted-foreground">
            {n.autor && `${nombreCompleto(n.autor)} · `}
            {diaDe(n.creado_en)} {horaDe(n.creado_en)}
          </small>
        </div>
      ))}
      {abierta && (
        <FormularioTexto
          etiqueta="Nueva nota"
          boton="Guardar nota"
          maximo={2000}
          onEnviar={async (mensaje) => {
            await agregarNota(solicitud.id, mensaje);
            onNota();
          }}
        />
      )}
    </section>
  );
}
