import { useState } from "react";
import { ArrowUpRight, Search, Plus, MapPin } from "lucide-react";
import { useDemo } from "@/context/DemoContext";
import { money } from "@/lib/residesk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageTitle } from "@/components/common/PageTitle";
import { Status } from "@/components/common/Status";
import building from "@/assets/Build-Hero.webp";
import { DetalleCopropiedadModal } from "./components/DetalleCopropiedadModal";
import { NuevaCopropiedadModal } from "./components/NuevaCopropiedadModal";

export function CopropiedadesPage() {
  const { communities, property } = useDemo();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const [tab, setTab] = useState("Información");
  const visible = communities.filter(
    (p) =>
      (property === "all" || p.id === property) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  const selected = communities.find((p) => p.id === detail);
  return (
    <>
      <PageTitle
        title="Copropiedades"
        subtitle="Comunidades, unidades y personas bajo tu administración."
        action={
          <Button onClick={() => setOpen(true)}>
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
        <span className="text-sm text-muted-foreground">{visible.length} copropiedades</span>
      </div>
      <div className="community-grid">
        {visible.map((p) => (
          <article className="community-card" key={p.id}>
            <img src={building} alt={`Edificio de ${p.name}`} />
            <div className="p-5">
              <div className="flex items-center justify-between">
                <p className="eyebrow">{p.city}</p>
                <Status>Activa</Status>
              </div>
              <h2 className="text-xl mt-3">{p.name}</h2>
              <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                <MapPin className="size-3" />
                {p.address}
              </p>
              <div className="flex gap-7 my-6">
                <div>
                  <strong className="text-2xl">{p.units}</strong>
                  <p className="text-xs text-muted-foreground">Unidades</p>
                </div>
                <div>
                  <strong className="text-lg">{money(p.debt)}</strong>
                  <p className="text-xs text-muted-foreground">Cartera en mora</p>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full justify-between"
                onClick={() => {
                  setDetail(p.id);
                  setTab("Información");
                }}
              >
                Administrar
                <ArrowUpRight />
              </Button>
            </div>
          </article>
        ))}
      </div>
      {!visible.length && <p className="empty-state">No hay copropiedades con esta búsqueda.</p>}
      <NuevaCopropiedadModal open={open} onClose={() => setOpen(false)} />
      <DetalleCopropiedadModal
        selected={selected}
        tab={tab}
        onTab={setTab}
        onClose={() => setDetail(null)}
      />
    </>
  );
}
