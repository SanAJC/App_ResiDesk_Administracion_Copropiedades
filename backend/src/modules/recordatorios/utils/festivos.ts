const FIJOS = [[1, 1], [5, 1], [7, 20], [8, 7], [12, 8], [12, 25]];

// Los que pasan al lunes siguiente
const TRASLADABLES = [[1, 6], [3, 19], [6, 29], [8, 15], [10, 12], [11, 1], [11, 11]];
const CHIQUINQUIRA = { desde: 2026, mes: 7, dia: 9 };

// Días respecto al domingo de Pascua: Jueves y Viernes Santo, Ascensión, Corpus y Sagrado Corazón
const DE_PASCUA = [-3, -2, 43, 64, 71];

const DIA = 86_400_000;

// Algoritmo anónimo gregoriano (Meeus)
function pascua(anio: number) {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  return Date.UTC(anio, mes - 1, ((h + l - 7 * m + 114) % 31) + 1);
}

function alLunes(fecha: number) {
  const dia = new Date(fecha).getUTCDay();
  return fecha + ((8 - dia) % 7) * DIA;
}

export function festivos(anio: number) {
  const trasladables =
    anio >= CHIQUINQUIRA.desde ? [...TRASLADABLES, [CHIQUINQUIRA.mes, CHIQUINQUIRA.dia]] : TRASLADABLES;
  const domingo = pascua(anio);
  const fechas = [
    ...FIJOS.map(([mes, dia]) => Date.UTC(anio, mes - 1, dia)),
    ...trasladables.map(([mes, dia]) => alLunes(Date.UTC(anio, mes - 1, dia))),
    ...DE_PASCUA.map((dias) => domingo + dias * DIA),
  ];
  return new Set(fechas.map((fecha) => new Date(fecha).toISOString().slice(0, 10)));
}
