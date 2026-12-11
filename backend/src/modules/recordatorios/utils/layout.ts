import { escaparHtml } from './formato.js';

export type DatosCopropiedad = {
  nombre: string;
  logo_url?: string | null;
  direccion?: string | null;
  telefono?: string | null;
  correo?: string | null;
};

const FUENTE = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function cabecera(copropiedad: DatosCopropiedad) {
  const nombre = escaparHtml(copropiedad.nombre);

  if (!copropiedad.logo_url) {
    return `<td valign="middle" class="texto" style="font-family:${FUENTE};font-size:22px;font-weight:700;line-height:28px;color:#0F172A;">${nombre}</td>`;
  }

  return `
    <td valign="middle" align="left">
      <img src="${escaparHtml(copropiedad.logo_url)}" alt="${nombre}" height="48" style="display:block;height:48px;width:auto;max-width:220px;">
    </td>
    <td valign="middle" align="right" class="tenue" style="font-family:${FUENTE};font-size:14px;line-height:20px;color:#64748B;">${nombre}</td>`;
}

function contacto(copropiedad: DatosCopropiedad) {
  const partes = [
    copropiedad.direccion && escaparHtml(copropiedad.direccion),
    copropiedad.telefono && escaparHtml(copropiedad.telefono),
    copropiedad.correo &&
      `<a href="mailto:${escaparHtml(copropiedad.correo)}" style="color:#64748B;text-decoration:underline;">${escaparHtml(copropiedad.correo)}</a>`,
  ].filter(Boolean);

  return partes.join(' &nbsp;·&nbsp; ');
}

/**
 * Carcasa común de los correos: cabecera con el logo de la copropiedad, el cuerpo y el pie.
 * Tablas y estilos en línea, porque es lo único que se ve igual en Gmail, Outlook y celulares.
 */
export function envolver(cuerpo: string, contexto: { copropiedad: DatosCopropiedad; preheader: string }) {
  const { copropiedad } = contexto;
  const preheader = escaparHtml(contexto.preheader.slice(0, 110));
  const datosContacto = contacto(copropiedad);

  return `<!DOCTYPE html>
<html lang="es" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${preheader}</title>
<style>
  body { margin:0; padding:0; width:100% !important; -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
  img { border:0; outline:none; text-decoration:none; -ms-interpolation-mode:bicubic; }
  @media only screen and (max-width:620px) {
    .contenedor { width:100% !important; }
    .margen { padding-left:20px !important; padding-right:20px !important; }
  }
  @media (prefers-color-scheme: dark) {
    .fondo { background-color:#0B1220 !important; }
    .tarjeta { background-color:#111A2E !important; }
    .texto { color:#E2E8F0 !important; }
    .tenue { color:#94A3B8 !important; }
  }
</style>
</head>
<body class="fondo" style="margin:0;padding:0;background-color:#EEF1F6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="fondo" bgcolor="#EEF1F6" style="background-color:#EEF1F6;">
  <tr>
    <td align="center" style="padding:28px 12px;">
      <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
      <table role="presentation" class="contenedor" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
        <tr>
          <td class="tarjeta margen" bgcolor="#FFFFFF" style="background-color:#FFFFFF;border-top:4px solid #1E40AF;border-radius:12px 12px 0 0;padding:24px 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>${cabecera(copropiedad)}</tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="tarjeta margen texto" bgcolor="#FFFFFF" style="background-color:#FFFFFF;border-top:1px solid #E2E8F0;padding:28px 32px 32px 32px;font-family:${FUENTE};font-size:16px;line-height:25px;color:#334155;border-radius:0 0 12px 12px;">
${cuerpo}
          </td>
        </tr>
        <tr>
          <td class="margen tenue" align="center" style="padding:22px 32px 4px 32px;font-family:${FUENTE};font-size:12px;line-height:19px;color:#64748B;">
            <strong>${escaparHtml(copropiedad.nombre)}</strong>${datosContacto ? `<br>${datosContacto}` : ''}
            <br><br>
            Si ya realizaste el pago, ignora este mensaje. Tratamos tus datos personales conforme a la Ley 1581 de 2012.
            <br>Enviado con ResiDesk.
          </td>
        </tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr>
</table>
</body>
</html>`;
}
