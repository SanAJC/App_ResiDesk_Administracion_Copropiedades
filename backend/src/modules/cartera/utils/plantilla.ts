import { join } from 'node:path';
import ExcelJS from 'exceljs';
import { ETIQUETA_FECHA, ETIQUETA_NIT, MAX_FILAS } from './columnas.js';

// Misma profundidad desde src/ y desde dist/
const LOGO = join(import.meta.dirname, '../../../../assets/logo.png');

const AMARILLO = 'FFFFD60A';
const OSCURO = 'FF1A1A1A';
const GRIS = 'FFBFBFBF';
const CASILLA = 'FFFFF7CC';

const BORDE = { style: 'thin' as const, color: { argb: GRIS } };
const BORDES = { top: BORDE, left: BORDE, bottom: BORDE, right: BORDE };

const COLUMNAS = [
  { titulo: 'UNIDAD', ancho: 16, formato: '@' },
  { titulo: 'TIPO DE DOCUMENTO', ancho: 21, formato: '@' },
  { titulo: 'CÉDULA', ancho: 16, formato: '@' },
  { titulo: 'NOMBRES', ancho: 30, formato: '@' },
  { titulo: 'APELLIDOS', ancho: 30, formato: '@' },
  { titulo: 'CELULAR', ancho: 15, formato: '@' },
  { titulo: 'CORREO', ancho: 32, formato: '@' },
  { titulo: 'VALOR EN MORA', ancho: 18, formato: '"$" #,##0;-"$" #,##0' },
  { titulo: 'DÍAS DE MORA', ancho: 14, formato: '0' },
];

const FILA_ENCABEZADOS = 6;

export type DatosPlantilla = {
  nombre: string;
  nit: string;
  unidades: string[];
  tipos_documento: string[];
};

function fondo(celda: ExcelJS.Cell, argb: string) {
  celda.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb } };
}

function aviso(mensaje: string, estilo: 'stop' | 'warning' = 'stop') {
  return {
    showErrorMessage: true,
    errorStyle: estilo,
    errorTitle: 'Dato no válido',
    error: mensaje,
    allowBlank: true,
  };
}

/** Plantilla de cartera de una copropiedad: encabezado con logo, tabla y listas de ayuda. */
export async function crearPlantilla({ nombre, nit, unidades, tipos_documento }: DatosPlantilla) {
  const libro = new ExcelJS.Workbook();
  const hoja = libro.addWorksheet('Cartera', {
    views: [{ state: 'frozen', ySplit: FILA_ENCABEZADOS, showGridLines: false }],
    pageSetup: { orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  hoja.columns = COLUMNAS.map(({ ancho }) => ({ width: ancho }));

  // Encabezado
  hoja.getRow(1).height = 56;
  const logo = libro.addImage({ filename: LOGO, extension: 'png' });
  hoja.addImage(logo, { tl: { col: 0.3, row: 0.1 }, ext: { width: 64, height: 64 } });
  hoja.mergeCells('B1:I1');
  const titulo = hoja.getCell('B1');
  titulo.value = 'RESIDESK · CARTERA DE SALDOS EN MORA';
  titulo.font = { bold: true, size: 18, color: { argb: OSCURO } };
  titulo.alignment = { vertical: 'middle' };

  const datos = [
    { etiqueta: 'COPROPIEDAD', valor: nombre.toUpperCase() },
    { etiqueta: ETIQUETA_NIT, valor: nit },
    { etiqueta: ETIQUETA_FECHA, valor: null },
  ];
  datos.forEach(({ etiqueta, valor }, indice) => {
    const fila = indice + 2;
    const rotulo = hoja.getCell(fila, 1);
    rotulo.value = etiqueta;
    rotulo.font = { bold: true };
    rotulo.border = BORDES;
    hoja.mergeCells(fila, 2, fila, 4);
    const celda = hoja.getCell(fila, 2);
    celda.value = valor;
    celda.border = BORDES;
    celda.alignment = { horizontal: 'left' };
  });

  const fecha = hoja.getCell('B4');
  fondo(fecha, CASILLA);
  fecha.numFmt = 'dd/mm/yyyy';
  // Sin tope superior: se puede llenar días después de descargarla. El futuro lo rechaza la carga
  fecha.dataValidation = {
    type: 'date',
    operator: 'greaterThan',
    formulae: [new Date(Date.UTC(2000, 0, 1))],
    ...aviso('Escribe la fecha de corte como DD/MM/AAAA'),
  };
  hoja.getCell('E4').value = '← escribe aquí la fecha de corte (DD/MM/AAAA)';
  hoja.getCell('E4').font = { italic: true, color: { argb: 'FF6B6B6B' } };

  // Tabla
  const encabezados = hoja.getRow(FILA_ENCABEZADOS);
  encabezados.height = 22;
  COLUMNAS.forEach(({ titulo }, indice) => {
    const celda = encabezados.getCell(indice + 1);
    celda.value = titulo;
    celda.font = { bold: true, color: { argb: OSCURO } };
    celda.alignment = { vertical: 'middle', horizontal: 'center' };
    celda.border = BORDES;
    fondo(celda, AMARILLO);
  });

  if (unidades.length > 0) {
    const lista = libro.addWorksheet('Unidades', { state: 'hidden' });
    unidades.forEach((codigo) => lista.addRow([codigo]));
  }

  const filas = Math.min(Math.max(unidades.length + 20, 100), MAX_FILAS);
  for (let n = FILA_ENCABEZADOS + 1; n <= FILA_ENCABEZADOS + filas; n++) {
    const fila = hoja.getRow(n);
    COLUMNAS.forEach(({ formato }, indice) => {
      const celda = fila.getCell(indice + 1);
      celda.numFmt = formato;
      celda.border = BORDES;
    });

    if (unidades.length > 0) {
      fila.getCell(1).dataValidation = {
        type: 'list',
        formulae: [`Unidades!$A$1:$A$${unidades.length}`],
        // Una unidad que no está en la lista se puede escribir: se crea al confirmar la carga
        ...aviso('Esta unidad no está en la lista: se creará como unidad nueva', 'warning'),
      };
    }
    fila.getCell(2).dataValidation = {
      type: 'list',
      formulae: [`"${tipos_documento.join(',')}"`],
      ...aviso('Elige un tipo de la lista (vacío = CC)'),
    };
    for (const columna of [4, 5]) {
      const letra = columna === 4 ? 'D' : 'E';
      fila.getCell(columna).dataValidation = {
        type: 'custom',
        formulae: [`EXACT(${letra}${n},UPPER(${letra}${n}))`],
        ...aviso('Escríbelo en MAYÚSCULAS'),
      };
    }
    fila.getCell(8).dataValidation = {
      type: 'decimal',
      operator: 'between',
      formulae: [-999999999999, 999999999999],
      ...aviso('Escribe solo números, sin puntos ni letras'),
    };
    fila.getCell(9).dataValidation = {
      type: 'whole',
      operator: 'greaterThanOrEqual',
      formulae: [0],
      ...aviso('Escribe un número entero de 0 en adelante'),
    };
  }

  const ayuda = libro.addWorksheet('Instrucciones', { views: [{ showGridLines: false }] });
  ayuda.columns = [{ width: 24 }, { width: 100 }];
  [
    ['COLUMNA', 'QUÉ ESCRIBIR'],
    [ETIQUETA_FECHA, 'Fecha del corte en la casilla amarilla, ej. 30/11/2026. No puede ser futura'],
    ['UNIDAD', 'Obligatoria. Elige de la lista; si la unidad no existe, escríbela y se creará al confirmar'],
    ['TIPO DE DOCUMENTO', 'Elige de la lista. Vacío cuenta como CC. Para empresas, elige NIT'],
    ['CÉDULA', 'Sin puntos. Puede ir vacía: el propietario la completa cuando active su cuenta'],
    ['NOMBRES Y APELLIDOS', 'Del propietario, en MAYÚSCULAS. Una empresa va solo en NOMBRES. Sin nombres no se registra al propietario'],
    ['CELULAR Y CORREO', 'Opcionales, pero sin correo no se le pueden enviar recordatorios. Con varios correos se usa el primero'],
    ['PROPIETARIO YA REGISTRADO', 'Si la unidad ya tiene propietario principal, sus datos no se modifican'],
    ['VALOR EN MORA', 'Obligatorio. Total que debe la unidad, en pesos. Negativo es saldo a favor'],
    ['DÍAS DE MORA', 'Si lo dejas vacío o en 0 y hay deuda, se toman 30 días'],
    ['UNIDADES SIN DEUDA', 'No es necesario escribirlas: una unidad que no aparezca queda sin deuda'],
    ['IMPORTANTE', 'No cambies los títulos, el NIT ni el orden de las filas del encabezado'],
  ].forEach((valores, indice) => {
    const fila = ayuda.addRow(valores);
    fila.eachCell((celda) => {
      celda.border = BORDES;
      celda.alignment = { vertical: 'top', wrapText: true };
      if (indice === 0) {
        celda.font = { bold: true };
        fondo(celda, AMARILLO);
      }
    });
  });

  return Buffer.from(await libro.xlsx.writeBuffer());
}
