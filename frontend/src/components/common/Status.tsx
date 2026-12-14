export function Status({ children }: { children: string }) {
  return (
    <span
      className={`status ${["Confirmada", "Respondida", "Entregado", "Abierto", "Al día", "Activa", "Cerrada"].includes(children) ? "status-success" : ["Rechazada", "Vencida", "En mora", "Rebotado", "Fallido"].includes(children) ? "status-danger" : "status-pending"}`}
    >
      <span />
      {children}
    </span>
  );
}
