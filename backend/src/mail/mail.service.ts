import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { LOGO_CID } from './logo.js';
import { leerConfigMail } from './mail.config.js';

// Logo de ResiDesk: se adjunta dentro del correo para que se vea sin URL pública
const LOGO = readFileSync(join(import.meta.dirname, '../../assets/logo.png'));

export type Correo = {
  nombreRemitente: string;
  para: string;
  asunto: string;
  html: string;
  responderA?: string | null;
};

export type ResultadoEnvio = { id: string; error?: undefined } | { error: string; id?: undefined };

export const MAX_LOTE = 100;

const REINTENTABLES = [
  'rate_limit_exceeded',
  'concurrent_idempotent_requests',
  'internal_server_error',
  'application_error',
];

// Fallas de la cuenta o del remitente: no son culpa del correo, así que no se marcan como fallidos
const DE_CONFIGURACION = [
  'no_configurado',
  'missing_api_key',
  'invalid_api_key',
  'restricted_api_key',
  'invalid_from_address',
  'invalid_access',
];

export class MailError extends Error {
  constructor(
    readonly codigo: string,
    mensaje: string,
    readonly estado: number | null = null,
  ) {
    super(mensaje);
  }

  // Se acabó el cupo del día o del mes en Resend: no tiene sentido reintentar hasta que se renueve
  get cuota() {
    if (this.codigo === 'daily_quota_exceeded') return 'diaria';
    if (this.codigo === 'monthly_quota_exceeded') return 'mensual';
    return null;
  }

  get deConfiguracion() {
    return DE_CONFIGURACION.includes(this.codigo);
  }

  get reintentable() {
    return REINTENTABLES.includes(this.codigo) || this.estado === null || this.estado >= 500;
  }
}

@Injectable()
export class MailService {
  private readonly config = leerConfigMail();
  private cliente?: Resend;

  get limites() {
    return { diario: this.config.limiteDiario, mensual: this.config.limiteMensual };
  }

  async enviar(correo: Correo, opciones: { idempotencyKey?: string } = {}) {
    const resend = this.resend();
    try {
      const { data, error } = await resend.emails.send(this.armar(correo), opciones);
      if (error) {
        throw new MailError(error.name, error.message, error.statusCode);
      }
      return data.id;
    } catch (error) {
      throw this.comoMailError(error);
    }
  }

  /**
   * Hasta 100 correos en una sola llamada. Devuelve un resultado por correo, en el mismo orden:
   * una dirección inválida solo falla ese correo, no el lote.
   */
  async enviarLote(correos: Correo[], opciones: { idempotencyKey?: string } = {}) {
    if (correos.length === 0 || correos.length > MAX_LOTE) {
      throw new Error(`Un lote admite de 1 a ${MAX_LOTE} correos`);
    }

    const resend = this.resend();
    try {
      const { data, error } = await resend.batch.send(
        correos.map((correo) => this.armar(correo)),
        { ...opciones, batchValidation: 'permissive' },
      );
      if (error) {
        throw new MailError(error.name, error.message, error.statusCode);
      }

      // `data` trae solo los correos aceptados; `errors`, la posición de los rechazados
      const rechazados = new Map(data.errors.map((e) => [e.index, e.message]));
      let aceptados = 0;
      return correos.map((_, indice): ResultadoEnvio => {
        const motivo = rechazados.get(indice);
        return motivo === undefined ? { id: data.data[aceptados++].id } : { error: motivo };
      });
    } catch (error) {
      throw this.comoMailError(error);
    }
  }

  /** Comprueba la firma de un webhook de Resend sobre el cuerpo tal cual llegó. */
  verificarWebhook(
    cuerpo: string,
    cabeceras: { id: string; timestamp: string; signature: string },
  ) {
    if (!this.config.webhookSecret) {
      throw new MailError('no_configurado', 'Falta RESEND_WEBHOOK_SECRET');
    }
    return this.resend().webhooks.verify({
      payload: cuerpo,
      headers: cabeceras,
      webhookSecret: this.config.webhookSecret,
    });
  }

  private resend() {
    if (!this.config.apiKey || !this.config.remitente) {
      throw new MailError('no_configurado', 'Faltan RESEND_API_KEY o MAIL_FROM');
    }
    this.cliente ??= new Resend(this.config.apiKey);
    return this.cliente;
  }

  private armar(correo: Correo) {
    // Sin comillas ni saltos de línea: el nombre va dentro del encabezado From
    const nombre = correo.nombreRemitente.replace(/["<>\\\r\n]/g, '').trim().slice(0, 80);
    const direccion = this.config.remitente!;

    return {
      from: nombre ? `"${nombre}" <${direccion}>` : direccion,
      to: correo.para,
      subject: correo.asunto,
      html: correo.html,
      ...(correo.html.includes(`cid:${LOGO_CID}`)
        ? { attachments: [{ filename: 'logo.png', content: LOGO, contentType: 'image/png', contentId: LOGO_CID }] }
        : {}),
      ...(correo.responderA ? { replyTo: correo.responderA } : {}),
    };
  }

  private comoMailError(error: unknown) {
    return error instanceof MailError
      ? error
      : new MailError('application_error', error instanceof Error ? error.message : 'Error de red');
  }
}
