import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";

export function HistorialCargas() {
  return (
    <section className="section-surface">
      <Table headers={["Archivo", "Copropiedad", "Fecha de carga", "Unidades", "Resultado"]}>
        <tr>
          <td>cartera_noviembre.xlsx</td>
          <td>Alameda del Parque</td>
          <td>20 nov. 2026 · 09:42</td>
          <td>128</td>
          <td>
            <Status>Confirmada</Status>
          </td>
        </tr>
        <tr>
          <td>cartera_octubre.xlsx</td>
          <td>Los Olivos</td>
          <td>21 oct. 2026 · 10:15</td>
          <td>96</td>
          <td>
            <Status>Confirmada</Status>
          </td>
        </tr>
      </Table>
    </section>
  );
}
