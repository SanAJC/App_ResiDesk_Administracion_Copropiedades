export type MailConfig = {
  apiKey: string | undefined;
  remitente: string | undefined;
  webhookSecret: string | undefined;
  limiteDiario: number;
  limiteMensual: number;
};

function entero(nombre: string, valor: string | undefined, porDefecto: number) {
  if (valor === undefined || valor.trim() === '') {
    return porDefecto;
  }
  if (!/^\d+$/.test(valor.trim()) || Number(valor) < 1) {
    throw new Error(`${nombre} debe ser un entero positivo`);
  }
  return Number(valor);
}

// Los valores por defecto son los del plan gratuito de Resend
export function leerConfigMail(env: NodeJS.ProcessEnv = process.env): MailConfig {
  return {
    apiKey: env.RESEND_API_KEY || undefined,
    remitente: env.MAIL_FROM || undefined,
    webhookSecret: env.RESEND_WEBHOOK_SECRET || undefined,
    limiteDiario: entero('MAIL_LIMITE_DIARIO', env.MAIL_LIMITE_DIARIO, 100),
    limiteMensual: entero('MAIL_LIMITE_MENSUAL', env.MAIL_LIMITE_MENSUAL, 3000),
  };
}
