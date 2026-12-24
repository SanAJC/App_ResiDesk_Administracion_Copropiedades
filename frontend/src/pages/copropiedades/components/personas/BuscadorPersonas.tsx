import { useCallback, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { buscarPersonas } from "@/api/personas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useConsulta } from "@/hooks/use-consulta";
import type { Persona } from "@/types/persona";

type Props = {
  acciones: (persona: Persona, recargar: () => void) => ReactNode;
};

export function BuscadorPersonas({ acciones }: Props) {
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState({ buscar: "", pagina: 1 });
  const pedir = useCallback(
    (signal: AbortSignal) => buscarPersonas(filtro.buscar, filtro.pagina, signal),
    [filtro],
  );
  const { datos, error, recargar } = useConsulta(pedir);
  const paginas = datos ? Math.max(1, Math.ceil(datos.total / datos.por_pagina)) : 1;

  return (
    <div className="space-y-3">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setFiltro({ buscar: texto.trim(), pagina: 1 });
        }}
      >
        <Input
          aria-label="Buscar persona"
          placeholder="Documento, nombres o apellidos…"
          maxLength={80}
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <Button type="submit" variant="outline">
          <Search />
          Buscar
        </Button>
      </form>
      {error && <p className="empty-state">{error}</p>}
      {!datos && !error && <p className="empty-state">Cargando…</p>}
      {datos && !datos.datos.length && <p className="empty-state">No hay personas.</p>}
      <ul>
        {datos?.datos.map((persona) => (
          <li
            key={persona.id}
            className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3"
          >
            <div className="text-sm">
              <strong className="font-medium">
                {persona.nombres} {persona.apellidos}
              </strong>
              <p className="text-xs text-muted-foreground">
                {persona.tipo_documento.codigo} {persona.numero_documento ?? "sin documento"}
                {persona.correo && ` · ${persona.correo}`}
              </p>
            </div>
            <div className="flex gap-1">{acciones(persona, recargar)}</div>
          </li>
        ))}
      </ul>
      {paginas > 1 && (
        <div className="flex items-center justify-between text-xs">
          <Button
            variant="ghost"
            size="sm"
            disabled={filtro.pagina === 1}
            onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina - 1 })}
          >
            Anterior
          </Button>
          <span>
            Página {filtro.pagina} de {paginas}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={filtro.pagina >= paginas}
            onClick={() => setFiltro({ ...filtro, pagina: filtro.pagina + 1 })}
          >
            Siguiente
          </Button>
        </div>
      )}
    </div>
  );
}
