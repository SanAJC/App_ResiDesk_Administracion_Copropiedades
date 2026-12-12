import { type ReactNode } from "react";

export function PageTitle({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-title">
      <div>
        <p className="eyebrow mb-2">RESIDESK / ADMINISTRACIÓN</p>
        <h1>{title}</h1>
        <p className="text-muted-foreground text-sm mt-2">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
