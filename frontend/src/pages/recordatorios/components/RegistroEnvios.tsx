import { Status } from "@/components/common/Status";
import { Table } from "@/components/common/Table";

export function RegistroEnvios() {
  return (
    <section className="section-surface">
      <Table headers={["Destinatario", "Unidad", "Asunto", "Fecha", "Entrega", "Apertura"]}>
        <tr>
          <td>Laura Martínez</td>
          <td>T2-504</td>
          <td>Estado de cuenta · noviembre</td>
          <td>20 nov. 09:00</td>
          <td>
            <Status>Entregado</Status>
          </td>
          <td>20 nov. 10:24</td>
        </tr>
        <tr>
          <td>Carlos Pérez</td>
          <td>T1-302</td>
          <td>Estado de cuenta · noviembre</td>
          <td>20 nov. 09:00</td>
          <td>
            <Status>Rebotado</Status>
          </td>
          <td>—</td>
        </tr>
      </Table>
      <p className="text-xs text-muted-foreground mt-4">
        Registro de ejemplo. Ningún correo ha sido enviado desde esta aplicación.
      </p>
    </section>
  );
}
