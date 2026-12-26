import writeXlsxFile from 'write-excel-file/node';

export type Hoja = {
  nombre: string;
  encabezados: string[];
  filas?: string[][];
  anchos?: number[];
};

/** Arma un .xlsx con una fila de encabezados en negrita por hoja. */
export function crearLibro(hojas: Hoja[]): Promise<Buffer> {
  return writeXlsxFile(
    hojas.map((hoja) => ({
      sheet: hoja.nombre,
      data: [
        hoja.encabezados.map((value) => ({ value, fontWeight: 'bold' as const })),
        ...(hoja.filas ?? []).map((fila) => fila.map((value) => ({ value }))),
      ],
      columns: (hoja.anchos ?? hoja.encabezados.map(() => 20)).map((width) => ({ width })),
      stickyRowsCount: 1,
    })),
  ).toBuffer();
}
