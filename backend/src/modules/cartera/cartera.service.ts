import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDisk, StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';
import type { StoredUpload } from '@nestjs/storage';
import { type Celda, leerHoja } from '../../excel/leer_hoja.js';
import { PrismaService } from '../../database/prisma.service.js';
import { normalizarDocumento } from '../persona/utils/documento.js';
import { aTexto, hoy } from '../persona/utils/fecha.js';
import {
  ColumnaCartera,
  COLUMNAS_CARTERA,
  CONCEPTO_CARTERA,
  ETIQUETA_FECHA,
  ETIQUETA_NIT,
  FILAS_VISTA_PREVIA,
  MAX_FILAS,
  MAX_REPORTE,
} from './utils/columnas.js';
import { EstadoCarga } from './utils/estado.js';
import { crearPlantilla } from './utils/plantilla.js';
import { normalizarTexto, parsearFecha, textoDe } from './utils/valores.js';
import { validarFilas } from './utils/validar_filas.js';

@Injectable()
export class CarteraService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectDisk('cartera') private readonly disk: StorageDisk,
  ) {}

  async plantilla(copropiedadId: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id: copropiedadId },
      select: {
        nombre: true,
        nit: true,
        unidad: { select: { codigo: true }, orderBy: { codigo: 'asc' } },
      },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }

    return crearPlantilla({
      nombre: copropiedad.nombre,
      nit: copropiedad.nit,
      unidades: copropiedad.unidad.map((u) => u.codigo),
    });
  }

  async subir(copropiedadId: number, usuarioId: number, archivo: StoredUpload) {
    try {
      await this.validarCopropiedad(copropiedadId);
      const analisis = await this.analizar(copropiedadId, archivo.key);

      const carga = await this.prisma.carga_cartera.create({
        data: {
          copropiedad_id: copropiedadId,
          usuario_id: usuarioId,
          archivo_nombre: archivo.originalname.slice(0, 200),
          archivo_url: archivo.key,
          fecha_corte: new Date(analisis.fecha_corte),
          estado: analisis.errores.length > 0 ? EstadoCarga.FALLIDA : EstadoCarga.PROCESANDO,
          filas_total: analisis.filas_total,
          error_carga: {
            createMany: {
              data: analisis.errores.slice(0, MAX_REPORTE).map(({ fila, columna, mensaje }) => ({
                fila,
                columna,
                mensaje,
              })),
            },
          },
        },
      });

      return { carga: this.respuestaCarga(carga), ...this.reporte(analisis) };
    } catch (error) {
      await this.disk.delete(archivo.key);
      throw error;
    }
  }

  async findAll(copropiedadId: number) {
    await this.validarCopropiedad(copropiedadId);
    const cargas = await this.prisma.carga_cartera.findMany({
      where: { copropiedad_id: copropiedadId },
      include: { usuario: { select: { correo_login: true } } },
      orderBy: { creado_en: 'desc' },
    });
    return cargas.map((carga) => this.respuestaCarga(carga));
  }

  async findOne(copropiedadId: number, id: number) {
    const carga = await this.buscar(copropiedadId, id);
    const errores = await this.prisma.error_carga.findMany({
      where: { carga_cartera_id: id },
      select: { fila: true, columna: true, mensaje: true },
      orderBy: { id: 'asc' },
    });

    // Solo las pendientes tienen vista previa: se vuelve a leer el archivo
    const reporte =
      carga.estado === EstadoCarga.PROCESANDO
        ? this.reporte(await this.analizar(copropiedadId, carga.archivo_url))
        : null;

    return { carga: this.respuestaCarga(carga), errores, ...reporte };
  }

  async confirmar(copropiedadId: number, id: number) {
    const carga = await this.buscar(copropiedadId, id);
    if (carga.estado === EstadoCarga.FALLIDA) {
      throw new ConflictException('La carga tiene errores: corrige el archivo y vuelve a subirlo');
    }
    if (carga.estado !== EstadoCarga.PROCESANDO) {
      throw new ConflictException('La carga ya fue confirmada');
    }

    // Se vuelve a validar: las unidades o conceptos pudieron cambiar desde la subida
    const analisis = await this.analizar(copropiedadId, carga.archivo_url);
    if (analisis.errores.length > 0) {
      await this.prisma.carga_cartera.update({
        where: { id },
        data: {
          estado: EstadoCarga.FALLIDA,
          error_carga: {
            createMany: {
              data: analisis.errores.slice(0, MAX_REPORTE).map(({ fila, columna, mensaje }) => ({
                fila,
                columna,
                mensaje,
              })),
            },
          },
        },
      });
      throw new ConflictException('El archivo ya no es válido: revisa los errores y vuelve a subirlo');
    }

    const confirmada = await this.prisma.$transaction(async (tx) => {
      // Solo una confirmación puede pasar de procesando a completada
      const { count } = await tx.carga_cartera.updateMany({
        where: { id, estado: EstadoCarga.PROCESANDO },
        data: { estado: EstadoCarga.COMPLETADA },
      });
      if (count === 0) {
        throw new ConflictException('La carga ya fue confirmada');
      }

      await tx.saldo_cartera.createMany({
        data: analisis.saldos.map((saldo) => ({
          carga_cartera_id: id,
          unidad_id: saldo.unidad_id,
          concepto_cobro_id: saldo.concepto_cobro_id,
          valor: saldo.valor,
          dias_mora: saldo.dias_mora,
        })),
      });

      return tx.carga_cartera.findUniqueOrThrow({ where: { id } });
    });

    return { carga: this.respuestaCarga(confirmada), ...this.reporte(analisis) };
  }

  /** NIT y fecha de corte escritos encima de la tabla. */
  private leerCabecera(cabecera: Celda[][], nit: string) {
    const dato = (etiqueta: string) =>
      cabecera.find((fila) => textoDe(fila[0]).toUpperCase() === etiqueta)?.[1];
    const digitos = (texto: string) => texto.replace(/\D/g, '');

    if (digitos(textoDe(dato(ETIQUETA_NIT))) !== digitos(nit)) {
      throw new BadRequestException(
        'El archivo no es de esta copropiedad: descarga su plantilla y vuelve a llenarla',
      );
    }

    const fecha = parsearFecha(dato(ETIQUETA_FECHA));
    if (fecha.error !== undefined) {
      throw new BadRequestException(`Fecha de corte: ${fecha.error}`);
    }
    if (fecha.valor > hoy()) {
      throw new BadRequestException('La fecha de corte no puede ser futura');
    }
    return fecha.valor;
  }

  private async validarCopropiedad(id: number) {
    const copropiedad = await this.prisma.copropiedad.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!copropiedad) {
      throw new NotFoundException('Copropiedad no encontrada');
    }
  }

  private async buscar(copropiedad_id: number, id: number) {
    const carga = await this.prisma.carga_cartera.findUnique({ where: { id, copropiedad_id } });
    if (!carga) {
      throw new NotFoundException('Carga no encontrada');
    }
    return carga;
  }

  /** Lee el archivo y lo valida contra la copropiedad. Todo el contexto se trae de una vez. */
  private async analizar(copropiedad_id: number, key: string) {
    let hoja;
    try {
      const { body } = await this.disk.get(key);
      hoja = await leerHoja(body, COLUMNAS_CARTERA, MAX_FILAS);
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) {
        throw new NotFoundException('El archivo de la carga ya no está disponible');
      }
      throw error;
    }

    const [copropiedad, unidades, conceptos, principales, tiposUnidad] = await Promise.all([
      this.prisma.copropiedad.findUniqueOrThrow({
        where: { id: copropiedad_id },
        select: { nit: true },
      }),
      this.prisma.unidad.findMany({ where: { copropiedad_id }, select: { id: true, codigo: true } }),
      this.prisma.concepto_cobro.findMany(),
      this.prisma.unidad_persona.findMany({
        where: { es_principal: true, fecha_fin: null, unidad: { copropiedad_id } },
        select: { unidad_id: true, persona: { select: { numero_documento: true } } },
      }),
      this.prisma.tipo_unidad.findFirst({ select: { id: true }, orderBy: { id: 'asc' } }),
    ]);

    const fecha_corte = this.leerCabecera(hoja.cabecera, copropiedad.nit);
    const concepto = conceptos.find(
      (c) => normalizarTexto(c.nombre) === normalizarTexto(CONCEPTO_CARTERA),
    );
    if (!concepto) {
      throw new BadRequestException(`Falta el concepto "${CONCEPTO_CARTERA}" en el catálogo`);
    }

    const codigosEnArchivo = hoja.filas
      .map((f) => normalizarTexto(String(f.celdas[ColumnaCartera.CODIGO_UNIDAD] ?? '')).toUpperCase())
      .filter(Boolean);
    const codigosExistentes = new Set(unidades.map((u) => u.codigo));
    const codigosNuevos = [...new Set(codigosEnArchivo)].filter((c) => !codigosExistentes.has(c));

    if (codigosNuevos.length > 0 && tiposUnidad) {
      await this.prisma.unidad.createMany({
        data: codigosNuevos.map((codigo) => ({
          copropiedad_id,
          tipo_unidad_id: tiposUnidad.id,
          codigo,
        })),
        skipDuplicates: true,
      });
      
      // Vuelve a leer para incluir las recién creadas
      const nuevas = await this.prisma.unidad.findMany({
        where: { copropiedad_id, codigo: { in: codigosNuevos } },
        select: { id: true, codigo: true },
      });
      unidades.push(...nuevas);
    }

    const resultado = validarFilas(hoja.filas, {
      unidades: new Map(unidades.map((u) => [u.codigo, u.id])),
      concepto_id: concepto.id,
      principales: new Map(
        principales.map((p) => [p.unidad_id, normalizarDocumento(p.persona.numero_documento)]),
      ),
    });

    return { ...resultado, fecha_corte, filas_total: hoja.filas.length };
  }

  private reporte(analisis: Awaited<ReturnType<CarteraService['analizar']>>) {
    const centavos = analisis.saldos.reduce((suma, saldo) => suma + Math.round(saldo.valor * 100), 0);
    return {
      resumen: {
        filas_validas: analisis.saldos.length,
        filas_con_error: new Set(analisis.errores.map((e) => e.fila)).size,
        unidades: new Set(analisis.saldos.map((s) => s.unidad_id)).size,
        total_valor: centavos / 100,
      },
      vista_previa: analisis.saldos.slice(0, FILAS_VISTA_PREVIA).map(({ fila, codigo_unidad, concepto, valor, dias_mora }) => ({
        fila,
        codigo_unidad,
        concepto,
        valor,
        dias_mora,
      })),
      errores: analisis.errores.slice(0, MAX_REPORTE),
      errores_total: analisis.errores.length,
      advertencias: analisis.advertencias.slice(0, MAX_REPORTE),
      advertencias_total: analisis.advertencias.length,
    };
  }

  // El archivo es interno: no se devuelve su clave
  private respuestaCarga<T extends { fecha_corte: Date; archivo_url: string }>({
    archivo_url,
    ...carga
  }: T) {
    return { ...carga, fecha_corte: aTexto(carga.fecha_corte) };
  }
}
