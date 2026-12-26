import { useCallback, useState } from "react";
import { ArrowDownToLine, Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { actualizarUnidad, borrarUnidad, crearUnidad, listarUnidades } from "@/api/unidades";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useConsulta } from "@/hooks/use-consulta";
import { exportCSV } from "@/lib/export-csv";
import type { Copropiedad } from "@/types/copropiedad";
import type { Unidad, UnidadDatos } from "@/types/unidad";
import { BotonConfirmar } from "@/components/common/BotonConfirmar";
import { ResidentesSinUnidad } from "./ResidentesSinUnidad";
import { UnidadFormulario } from "./UnidadFormulario";
import { VinculosUnidad } from "./VinculosUnidad";

const COLUMNAS = [
  "Código de unidad",
  "Tipo",
  "Coeficiente",
  "Nombre",
  "Documento",
  "Correo",
  "Teléfono",
];

export function UnidadesTab({ copropiedad }: { copropiedad: Copropiedad }) {
  const { id, numero_unidades } = copropiedad;
  const { guardar: guardarCopropiedad } = useCopropiedades();
  const pedir = useCallback((signal: AbortSignal) => listarUnidades(id, signal), [id]);
  const { datos, error, recargar } = useConsulta(pedir);
  const [editando, setEditando] = useState<Unidad | "nueva" | null>(null);
  const [abierta, setAbierta] = useState<number | null>(null);
  const [buscar, setBuscar] = useState("");
  // Sube cuando cambia un vínculo: las dos listas se vuelven a pedir
  const [version, setVersion] = useState(0);
  const vinculosCambiaron = () => setVersion((v) => v + 1);

  const visibles = datos?.filter((u) => u.codigo.toLowerCase().includes(buscar.toLowerCase()));
  // El total lo calcula el backend: aquí solo se refleja sin volver a pedir la lista
  const contar = (cambio: number) =>
    guardarCopropiedad({ ...copropiedad, numero_unidades: numero_unidades + cambio });

  const guardar = async (valores: UnidadDatos) => {
    if (editando === "nueva") {
      await crearUnidad(id, valores);
      contar(1);
    } else if (editando) {
      await actualizarUnidad(id, editando.id, valores);
    }
    setEditando(null);
    recargar();
    toast.success("Unidad guardada");
  };

  if (editando) {
    return (
      <UnidadFormulario
        {...(editando === "nueva" ? {} : { inicial: editando })}
        onGuardar={guardar}
        onCancelar={() => setEditando(null)}
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Input
          className="min-w-40 flex-1"
          aria-label="Buscar unidad"
          placeholder="Buscar por código…"
          value={buscar}
          onChange={(e) => setBuscar(e.target.value)}
        />
        <Button onClick={() => setEditando("nueva")}>
          <Plus />
          Nueva unidad
        </Button>
        <Button variant="outline" onClick={() => exportCSV("plantilla-unidades.csv", [COLUMNAS])}>
          <ArrowDownToLine />
          Plantilla
        </Button>
      </div>
      <ResidentesSinUnidad
        key={version}
        copropiedadId={id}
        unidades={datos ?? []}
        onAsignado={(unidadId) => {
          setAbierta(unidadId);
          vinculosCambiaron();
        }}
      />
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {visibles && !visibles.length && <p className="empty-state">No hay unidades.</p>}
      <ul>
        {visibles?.map((unidad) => (
          <li key={unidad.id} className="border-b border-border py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm">
                <strong className="font-medium">{unidad.codigo}</strong>
                <p className="text-xs text-muted-foreground">
                  {unidad.tipo_unidad.nombre} · {unidad.coeficiente} %
                  {unidad.area_m2 && ` · ${unidad.area_m2} m²`}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  aria-expanded={abierta === unidad.id}
                  onClick={() => setAbierta(abierta === unidad.id ? null : unidad.id)}
                >
                  <Users />
                  Personas
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditando(unidad)}>
                  Editar
                </Button>
                <BotonConfirmar
                  texto="Borrar"
                  confirmacion="Borrar unidad y sus vínculos"
                  onConfirmar={async () => {
                    await borrarUnidad(id, unidad.id);
                    contar(-1);
                    recargar();
                    vinculosCambiaron();
                    toast.success("Unidad borrada");
                  }}
                />
              </div>
            </div>
            {abierta === unidad.id && (
              <VinculosUnidad
                key={version}
                copropiedadId={id}
                unidadId={unidad.id}
                onCambio={vinculosCambiaron}
              />
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
