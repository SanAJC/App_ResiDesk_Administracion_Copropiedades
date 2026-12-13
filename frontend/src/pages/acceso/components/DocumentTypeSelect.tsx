import { useEffect, useState, type ComponentProps } from "react";
import { listarTiposDocumento } from "@/api/catalogos";
import type { TipoDocumento } from "@/types/auth";
import { Campo } from "./Campo";

type Props = ComponentProps<"select"> & { error?: string | undefined };

export function DocumentTypeSelect({ error, ...select }: Props) {
  const [tipos, setTipos] = useState<TipoDocumento[]>([]);
  const [fallo, setFallo] = useState("");

  useEffect(() => {
    const control = new AbortController();
    listarTiposDocumento(control.signal)
      .then(setTipos)
      .catch((e: Error) => {
        if (!control.signal.aborted) setFallo(e.message);
      });
    return () => control.abort();
  }, []);

  return (
    <Campo label="Tipo de documento" error={fallo || error}>
      <select
        {...select}
        className="h-[42px] w-full rounded-[9px] border border-input bg-card px-3 text-base sm:text-[13px]"
      >
        <option value="">{tipos.length ? "Elige uno" : "Cargando…"}</option>
        {tipos.map((tipo) => (
          <option key={tipo.id} value={tipo.id}>
            {tipo.nombre}
          </option>
        ))}
      </select>
    </Campo>
  );
}
