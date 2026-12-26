import { Table } from "@/components/common/Table";
import type { ErrorFila } from "@/types/cartera";

export function TablaErrores({ errores }: { errores: ErrorFila[] }) {
  return (
    <Table headers={["Fila", "Columna", "Error"]}>
      {errores.map((e) => (
        <tr key={`${e.fila}-${e.columna}-${e.mensaje}`}>
          <td>{e.fila}</td>
          <td>{e.columna}</td>
          <td>{e.mensaje}</td>
        </tr>
      ))}
    </Table>
  );
}
