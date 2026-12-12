export const properties = [
  {
    id: "alameda",
    name: "Alameda del Parque",
    city: "Bogotá",
    address: "Carrera 15 # 103–42",
    nit: "900.456.781-2",
    units: 128,
    debt: 18450000,
    contact: "administracion@alameda.co",
  },
  {
    id: "olivos",
    name: "Los Olivos",
    city: "Medellín",
    address: "Calle 32 # 74–18",
    nit: "901.234.560-8",
    units: 96,
    debt: 12300000,
    contact: "administracion@olivos.co",
  },
  {
    id: "bosque",
    name: "Reserva del Bosque",
    city: "Chía",
    address: "Avenida Pradilla # 8–36",
    nit: "900.789.123-4",
    units: 64,
    debt: 7650000,
    contact: "administracion@bosque.co",
  },
];
export const money = (value: number) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
export function ordinaryAssemblyNoticeValid(sent: string, date: string) {
  return (Date.parse(`${date}T00:00:00Z`) - Date.parse(`${sent}T00:00:00Z`)) / 86400000 >= 15;
}
export type Booking = {
  id: string;
  zone: string;
  date: string;
  time: string;
  unit: string;
  status: string;
  property: string;
};
export type RequestItem = {
  id: string;
  title: string;
  category: string;
  property: string;
  unit: string;
  status: string;
  description: string;
};
