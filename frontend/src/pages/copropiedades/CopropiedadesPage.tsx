import { useState } from "react";
import { Search, Plus } from "lucide-react";
import { PageTitle } from "@/components/common/PageTitle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCopropiedades } from "@/context/CopropiedadesContext";
import { useDemo } from "@/context/DemoContext";
import { CopropiedadCard } from "./components/CopropiedadCard";
import { DetalleCopropiedadModal } from "./components/DetalleCopropiedadModal";
import { NuevaCopropiedadModal } from "./components/NuevaCopropiedadModal";

export function CopropiedadesPage() {
  const { copropiedades, estado, recargar } = useCopropiedades();
  const { property } = useDemo();
  const [search, setSearch] = useState("");
  const [nueva, setNueva] = useState(false);
  const [detalle, setDetalle] = useState<number | null>(null);

  const visibles = copropiedades.filter(
    (c) =>
      (property === "all" || String(c.id) === property) &&
      c.nombre.toLowerCase().includes(search.toLowerCase()),
  );
  const elegida = copropiedades.find((c) => c.id === detalle);

  return (
    <>
      <PageTitle
        title="Copropiedades"
        subtitle="Comunidades, unidades y personas bajo tu administración."
        action={
          <Button onClick={() => setNueva(true)}>
            <Plus />
            Nueva copropiedad
          </Button>
        }
      />
      <div className="toolbar">
        <div className="search-input">
          <Search />
          <Input
            aria-label="Buscar copropiedad"
            placeholder="Buscar por nombre…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="text-sm text-muted-foreground">{visibles.length} copropiedades</span>
      </div>
      {estado === "cargando" && <p className="empty-state">Cargando…</p>}
      {estado === "error" && (
        <div className="empty-state">
          <p>No se pudieron cargar las copropiedades.</p>
          <Button onClick={recargar}>Reintentar</Button>
        </div>
      )}
      {estado === "lista" && (
        <>
          <div className="community-grid">
            {visibles.map((c) => (
              <CopropiedadCard key={c.id} copropiedad={c} onAdministrar={() => setDetalle(c.id)} />
            ))}
          </div>
          {!visibles.length && (
            <p className="empty-state">
              {copropiedades.length
                ? "No hay copropiedades con esta búsqueda."
                : "Aún no tienes copropiedades. Crea la primera."}
            </p>
          )}
        </>
      )}
      <NuevaCopropiedadModal
        open={nueva}
        onClose={() => setNueva(false)}
        onCreada={(id) => {
          setNueva(false);
          // Se abre el detalle para entregar el código
          setDetalle(id);
        }}
      />
      {elegida && (
        <DetalleCopropiedadModal copropiedad={elegida} onClose={() => setDetalle(null)} />
      )}
    </>
  );
}
