import { Button } from "@/components/ui/button";

type Props = {
  pagina: number;
  total: number;
  porPagina: number;
  onPagina: (pagina: number) => void;
};

export function Paginacion({ pagina, total, porPagina, onPagina }: Props) {
  const paginas = Math.ceil(total / porPagina);
  if (paginas <= 1) return null;

  return (
    <div className="flex items-center justify-between text-xs mt-3">
      <Button variant="ghost" size="sm" disabled={pagina <= 1} onClick={() => onPagina(pagina - 1)}>
        Anterior
      </Button>
      <span>
        Página {pagina} de {paginas}
      </span>
      <Button
        variant="ghost"
        size="sm"
        disabled={pagina >= paginas}
        onClick={() => onPagina(pagina + 1)}
      >
        Siguiente
      </Button>
    </div>
  );
}
