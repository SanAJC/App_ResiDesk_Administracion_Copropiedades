import { DatosCopropiedad, envolver } from './layout.js';
import { escaparHtml } from './formato.js';
import { AMARILLO, GRIS, NEGRO } from './layout.js';

// Datos que cambian en cada correo; el texto de la plantilla es fijo
export type DatosCorreo = {
  nombre: string;
  unidad: string;
  valor: string;
  fecha_corte: string;
};

const FUENTE = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function fila(etiqueta: string, valor: string, grande = false) {
  return `
      <tr>
        <td style="padding:6px 0;font-family:${FUENTE};font-size:13px;line-height:18px;color:${GRIS};">${etiqueta}</td>
      </tr>
      <tr>
        <td style="padding:0 0 10px 0;font-family:${FUENTE};font-size:${grande ? '26px' : '16px'};line-height:${grande ? '32px' : '22px'};font-weight:700;color:${NEGRO};">${valor}</td>
      </tr>`;
}

/** Plantilla única de los recordatorios de pago: arma el asunto y el HTML final. */
export function componerRecordatorio(copropiedad: DatosCopropiedad, datos: DatosCorreo) {
  const nombre = escaparHtml(datos.nombre);
  const unidad = escaparHtml(datos.unidad);
  const valor = escaparHtml(datos.valor);
  const fecha = escaparHtml(datos.fecha_corte);

  const asunto = `Recordatorio de pago · Unidad ${datos.unidad} · ${copropiedad.nombre}`;

  const cuerpo = `<p style="margin:0 0 16px 0;">Hola ${nombre},</p>
<p style="margin:0 0 20px 0;">Te recordamos que, a la fecha de corte del ${fecha}, tu unidad tiene un saldo pendiente con la administración.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FDF8D2;border:1px solid #F0E9B0;border-left:4px solid ${AMARILLO};border-radius:8px;">
  <tr>
    <td style="padding:14px 20px 4px 20px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${fila('Unidad', unidad)}${fila('Valor adeudado', valor, true)}${fila('Fecha de corte', fecha)}
      </table>
    </td>
  </tr>
</table>
<p style="margin:24px 0 20px 0;">Si ya realizaste el pago, ignora este mensaje. Si tienes alguna duda o necesitas los datos para pagar, responde a este correo y con gusto te ayudamos.</p>
<p style="margin:0;">Cordialmente,<br><strong>Administración de ${escaparHtml(copropiedad.nombre)}</strong></p>`;

  return { asunto, html: envolver(cuerpo, { copropiedad, preheader: asunto }) };
}
