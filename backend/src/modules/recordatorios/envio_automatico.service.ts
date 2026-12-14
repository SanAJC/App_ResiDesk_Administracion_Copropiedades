import { createHash } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { EstadoEnvio } from '../../generated/prisma/enums.js';
import { Correo, MailError, MailService, MAX_LOTE } from '../../mail/mail.service.js';
import { aTexto } from '../persona/utils/fecha.js';
import { EnvioService } from './envio.service.js';
import { Destinatario, MorososService } from './morosos.service.js';
import {
  DIAS_GRACIA,
  enBogota,
  franjaDe,
  horaAMinutos,
  horaATexto,
  ocurrencia,
} from './utils/tiempo.js';
import { formatearFecha, formatearValor } from './utils/formato.js';
import { componerRecordatorio } from './utils/plantilla.js';


const DIAS_VIGENCIA = 7;
const PAUSA_ENTRE_LOTES_MS = 150;

type Tiempo = ReturnType<typeof enBogota>;

/** Lanza las reglas del mes y envía los pendientes respetando los topes diario y mensual. */
@Injectable()
export class EnvioAutomaticoService {
  private readonly logger = new Logger(EnvioAutomaticoService.name);
  private ejecutando = false;

  constructor(
    private readonly prisma: PrismaService,
    private readonly morosos: MorososService,
    private readonly envios: EnvioService,
    private readonly mail: MailService,
  ) {}

  // Un ciclo lento no se solapa con el siguiente
  async procesar(ahora = new Date()) {
    if (this.ejecutando) {
      return;
    }
    this.ejecutando = true;
    try {
      const tiempo = enBogota(ahora);
      await this.lanzarReglas(tiempo);
      await this.vencerPendientes(ahora);
      const franja = franjaDe(tiempo.fecha);
      if (franja && tiempo.minutos >= franja.desde && tiempo.minutos <= franja.hasta) {
        await this.enviarPendientes(tiempo);
      }
    } catch (error) {
      this.logger.error('Falló el ciclo de recordatorios', error instanceof Error ? error.stack : error);
    } finally {
      this.ejecutando = false;
    }
  }

  // Una regla genera un lote por mes, el día y la hora que tiene configurados
  private async lanzarReglas(tiempo: Tiempo) {
    const reglas = await this.prisma.regla_recordatorio.findMany({
      where: {
        activa: true,
        copropiedad: { activa: true },
        dia_envio_mes: { lte: tiempo.dia, gte: tiempo.dia - DIAS_GRACIA },
      },
      select: {
        id: true,
        copropiedad_id: true,
        dia_envio_mes: true,
        hora_envio: true,
        vigente_desde: true,
        dias_mora_desde: true,
        dias_mora_hasta: true,
        envio_lote: { where: { programado_para: { gte: tiempo.inicioMes } }, select: { id: true }, take: 1 },
      },
    });

    for (const regla of reglas) {
      const llego =
        tiempo.dia > regla.dia_envio_mes || tiempo.minutos >= horaAMinutos(regla.hora_envio);
      const hora = horaATexto(regla.hora_envio);
      const atrasada = ocurrencia(tiempo.fecha, regla.dia_envio_mes, hora) < regla.vigente_desde;
      if (!llego || atrasada || regla.envio_lote.length > 0) {
        continue;
      }

      const resultado = await this.morosos.buscar(regla.copropiedad_id, {
        dias_mora_desde: regla.dias_mora_desde,
        dias_mora_hasta: regla.dias_mora_hasta,
      });
      // Sin cartera útil se reintenta en el siguiente ciclo; sin morosos el mes queda cerrado
      if (resultado.error && resultado.error !== 'sin_morosos') {
        this.logger.warn(`Regla ${regla.id} sin lanzar: ${resultado.error}`);
        continue;
      }

      await this.envios.crearLote({
        copropiedad_id: regla.copropiedad_id,
        regla_recordatorio_id: regla.id,
        destinatarios: await this.sinRepetir(regla, tiempo, resultado.destinatarios ?? []),
      });
    }
  }

  // Una regla nueva o reactivada no le escribe a quien este mes ya recibió el de una anterior
  private async sinRepetir(
    regla: { copropiedad_id: number; vigente_desde: Date },
    tiempo: Tiempo,
    destinatarios: Destinatario[],
  ) {
    if (destinatarios.length === 0 || regla.vigente_desde <= tiempo.inicioMes) {
      return destinatarios;
    }
    const anteriores = await this.prisma.envio_correo.findMany({
      where: {
        persona_id: { in: destinatarios.map((destinatario) => destinatario.persona_id) },
        estado: { notIn: [EstadoEnvio.FALLIDO, EstadoEnvio.OMITIDO] },
        // Sin usuario creador = lote de una regla, aunque ya se haya borrado
        envio_lote: {
          copropiedad_id: regla.copropiedad_id,
          creado_por: null,
          creado_en: { gte: tiempo.inicioMes, lt: regla.vigente_desde },
        },
      },
      select: { persona_id: true },
    });
    const avisados = new Set(anteriores.map((correo) => correo.persona_id));
    return destinatarios.filter((destinatario) => !avisados.has(destinatario.persona_id));
  }

  private async vencerPendientes(ahora: Date) {
    const limite = new Date(ahora.getTime() - DIAS_VIGENCIA * 86_400_000);
    await this.prisma.envio_correo.updateMany({
      where: { estado: EstadoEnvio.PENDIENTE, envio_lote: { creado_en: { lt: limite } } },
      data: { estado: EstadoEnvio.OMITIDO, error: `No salió en ${DIAS_VIGENCIA} días` },
    });
  }

  private async enviarPendientes(tiempo: Tiempo) {
    const { diario, mensual } = this.mail.limites;
    const [hoy, mes] = await Promise.all([
      this.prisma.envio_correo.count({ where: { enviado_en: { gte: tiempo.inicioDia } } }),
      this.prisma.envio_correo.count({ where: { enviado_en: { gte: tiempo.inicioMes } } }),
    ]);
    let cupo = Math.min(diario - hoy, mensual - mes);

    // Un recordatorio por persona al día: los demás esperan al siguiente día hábil
    const escritas = new Set<number>();
    // El id sirve de cursor: lo que se salta (cartera vieja) no se vuelve a leer en este ciclo
    let despuesDe = 0n;
    while (cupo > 0) {
      const pendientes = await this.prisma.envio_correo.findMany({
        where: {
          estado: EstadoEnvio.PENDIENTE,
          id: { gt: despuesDe },
          persona: { envio_correo: { none: { enviado_en: { gte: tiempo.inicioDia } } } },
        },
        orderBy: { id: 'asc' },
        take: cupo,
        select: {
          id: true,
          persona_id: true,
          correo_destino: true,
          persona: { select: { nombres: true, apellidos: true } },
          envio_lote: {
            select: {
              copropiedad_id: true,
              copropiedad: {
                select: { nombre: true, logo_url: true, direccion: true, telefono: true, correo: true },
              },
            },
          },
        },
      });
      if (pendientes.length === 0) {
        return;
      }
      despuesDe = pendientes[pendientes.length - 1].id;

      const { deuda } = await this.morosos.porPersona(
        [...new Set(pendientes.map((p) => p.envio_lote.copropiedad_id))],
        [...new Set(pendientes.map((p) => p.persona_id))],
      );
      // Con cartera vieja no hay datos fiables: el correo espera la siguiente carga
      const desactualizadas = await this.desactualizadas(pendientes.map((p) => p.envio_lote.copropiedad_id));

      const omitir: bigint[] = [];
      const listos: { id: bigint; correo: Correo }[] = [];
      for (const pendiente of pendientes) {
        const { copropiedad_id, copropiedad } = pendiente.envio_lote;
        if (desactualizadas.has(copropiedad_id) || escritas.has(pendiente.persona_id)) {
          continue;
        }
        const debe = deuda.get(`${copropiedad_id}:${pendiente.persona_id}`);
        if (!debe) {
          omitir.push(pendiente.id);
          continue;
        }

        const { asunto, html } = componerRecordatorio(copropiedad, {
          nombre: `${pendiente.persona.nombres} ${pendiente.persona.apellidos}`,
          unidad: debe.unidades.join(', '),
          valor: formatearValor(debe.total),
          fecha_corte: formatearFecha(aTexto(debe.fecha_corte)),
        });
        escritas.add(pendiente.persona_id);
        listos.push({
          id: pendiente.id,
          correo: {
            nombreRemitente: copropiedad.nombre,
            para: pendiente.correo_destino,
            asunto,
            html,
            responderA: copropiedad.correo,
          },
        });
      }

      if (omitir.length > 0) {
        await this.prisma.envio_correo.updateMany({
          where: { id: { in: omitir }, estado: EstadoEnvio.PENDIENTE },
          data: { estado: EstadoEnvio.OMITIDO, error: 'Sin saldo pendiente' },
        });
      }

      for (let i = 0; i < listos.length; i += MAX_LOTE) {
        const grupo = listos.slice(i, i + MAX_LOTE);
        if (!(await this.enviarGrupo(grupo))) {
          return;
        }
        cupo -= grupo.length;
        await new Promise((resolver) => setTimeout(resolver, PAUSA_ENTRE_LOTES_MS));
      }
      // Lo omitido no gasta cupo, así que se vuelve a llenar
    }
  }

  private async desactualizadas(copropiedadIds: number[]) {
    const vigentes = await this.morosos.cargasVigentes([...new Set(copropiedadIds)]);
    return new Set(
      [...vigentes.values()]
        .filter((carga) => this.morosos.desactualizada(carga.fecha_corte))
        .map((carga) => carga.copropiedad_id),
    );
  }

  /** Devuelve false si hay que parar el ciclo (tope de Resend, falla de configuración o de red). */
  private async enviarGrupo(grupo: { id: bigint; correo: Correo }[]) {
    const ids = grupo.map((item) => item.id);
    // Si el ciclo se corta después de que Resend aceptó el lote, el reintento no duplica los correos
    const idempotencyKey = `rec-${createHash('sha1').update(ids.join(',')).digest('hex')}`;

    try {
      const resultados = await this.mail.enviarLote(
        grupo.map((item) => item.correo),
        { idempotencyKey },
      );
      const ahora = new Date();
      // Cada correo guarda su propio id de Resend, así que son escrituras distintas (máximo 100)
      await this.prisma.$transaction(
        resultados.map((resultado, i) =>
          this.prisma.envio_correo.update({
            where: { id: ids[i] },
            data: resultado.id
              ? { estado: EstadoEnvio.ENVIADO, proveedor_msg_id: resultado.id, enviado_en: ahora }
              : { estado: EstadoEnvio.FALLIDO, error: resultado.error },
          }),
        ),
      );
      return true;
    } catch (error) {
      if (!(error instanceof MailError)) {
        throw error;
      }
      if (error.cuota || error.reintentable || error.deConfiguracion) {
        const motivo = error.cuota ? `tope ${error.cuota} de Resend` : error.message;
        this.logger.warn(`Envío detenido, los pendientes esperan: ${motivo}`);
        return false;
      }
      // Resend rechazó el lote completo: no tiene sentido reintentarlo igual
      await this.prisma.envio_correo.updateMany({
        where: { id: { in: ids } },
        data: { estado: EstadoEnvio.FALLIDO, error: error.message },
      });
      return true;
    }
  }
}
