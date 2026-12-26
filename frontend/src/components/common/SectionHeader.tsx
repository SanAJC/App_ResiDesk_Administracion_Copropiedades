import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SectionHeader({
  title,
  link,
  to,
}: {
  title: string;
  link?: string;
  to?: "/panel" | "/copropiedades" | "/reservas" | "/solicitudes" | "/cartera" | "/asambleas";
}) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {link && to && (
        <Button variant="ghost" size="sm" asChild>
          <Link to={to}>
            {link}
            <ArrowUpRight />
          </Link>
        </Button>
      )}
    </div>
  );
}
