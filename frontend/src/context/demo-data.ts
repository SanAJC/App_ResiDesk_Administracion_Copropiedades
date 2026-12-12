import type { Booking, RequestItem } from "@/lib/residesk";

export const initialBookings: Booking[] = [
  {
    id: "R-1042",
    zone: "Salón social",
    date: "2026-11-28",
    time: "14:00 – 18:00",
    unit: "T2-504",
    status: "Pendiente",
    property: "alameda",
  },
  {
    id: "R-1041",
    zone: "Zona BBQ",
    date: "2026-11-29",
    time: "10:00 – 14:00",
    unit: "T1-302",
    status: "Confirmada",
    property: "alameda",
  },
  {
    id: "R-1040",
    zone: "Cancha múltiple",
    date: "2026-11-30",
    time: "08:00 – 10:00",
    unit: "T3-201",
    status: "Confirmada",
    property: "olivos",
  },
];

export const initialRequests: RequestItem[] = [
  {
    id: "PQ-0087",
    title: "Filtración en parqueadero",
    category: "Reporte de daño",
    property: "alameda",
    unit: "T2-504",
    status: "Radicada",
    description: "Hay una filtración junto al parqueadero 42. Solicito revisión del área.",
  },
  {
    id: "PQ-0086",
    title: "Ruido fuera de horario",
    category: "Queja",
    property: "olivos",
    unit: "T1-302",
    status: "En gestión",
    description: "Se reporta ruido después de las 10 de la noche en la torre 1.",
  },
  {
    id: "PQ-0085",
    title: "Iluminación del sendero",
    category: "Sugerencia",
    property: "bosque",
    unit: "C-018",
    status: "Respondida",
    description: "Propuesta para mejorar la iluminación del sendero peatonal.",
  },
];
