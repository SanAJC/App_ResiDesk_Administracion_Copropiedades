import { lazy, type ReactNode } from "react";

const PanelPage = lazy(() =>
  import("@/pages/panel/PanelPage").then((m) => ({ default: m.PanelPage })),
);
const CopropiedadesPage = lazy(() =>
  import("@/pages/copropiedades/CopropiedadesPage").then((m) => ({ default: m.CopropiedadesPage })),
);
const CarteraPage = lazy(() =>
  import("@/pages/cartera/CarteraPage").then((m) => ({ default: m.CarteraPage })),
);
const ReservasPage = lazy(() =>
  import("@/pages/reservas/ReservasPage").then((m) => ({ default: m.ReservasPage })),
);
const RecordatoriosPage = lazy(() =>
  import("@/pages/recordatorios/RecordatoriosPage").then((m) => ({ default: m.RecordatoriosPage })),
);
const SolicitudesPage = lazy(() =>
  import("@/pages/solicitudes/SolicitudesPage").then((m) => ({ default: m.SolicitudesPage })),
);
const AsambleasPage = lazy(() =>
  import("@/pages/asambleas/AsambleasPage").then((m) => ({ default: m.AsambleasPage })),
);
const InicioResidentePage = lazy(() =>
  import("@/pages/residente/inicio/InicioResidentePage").then((m) => ({
    default: m.InicioResidentePage,
  })),
);
const ReservarPage = lazy(() =>
  import("@/pages/residente/reservar/ReservarPage").then((m) => ({ default: m.ReservarPage })),
);
const MisReservasPage = lazy(() =>
  import("@/pages/residente/reservas/MisReservasPage").then((m) => ({
    default: m.MisReservasPage,
  })),
);
const MisSolicitudesPage = lazy(() =>
  import("@/pages/residente/solicitudes/MisSolicitudesPage").then((m) => ({
    default: m.MisSolicitudesPage,
  })),
);
const AsambleasResidentePage = lazy(() =>
  import("@/pages/residente/asambleas/AsambleasResidentePage").then((m) => ({
    default: m.AsambleasResidentePage,
  })),
);
const MiCuentaPage = lazy(() =>
  import("@/pages/residente/cuenta/MiCuentaPage").then((m) => ({ default: m.MiCuentaPage })),
);
const AccesoPage = lazy(() =>
  import("@/pages/acceso/AccesoPage").then((m) => ({ default: m.AccesoPage })),
);

const PrivacidadPage = lazy(() =>
  import("@/pages/legal/PrivacidadPage").then((m) => ({ default: m.PrivacidadPage })),
);
const CookiesPage = lazy(() =>
  import("@/pages/legal/CookiesPage").then((m) => ({ default: m.CookiesPage })),
);

const LandingPage = lazy(() =>
  import("@/pages/landing/LandingPage").then((m) => ({ default: m.LandingPage })),
);

export type AppRoute = { path: string; element: ReactNode; title: string; description: string };

export const adminRoutes: AppRoute[] = [
  {
    path: "/panel",
    element: <PanelPage />,
    title: "Panel general",
    description: "Resumen de copropiedades, cartera, reservas y solicitudes en ResiDesk.",
  },
  {
    path: "/copropiedades",
    element: <CopropiedadesPage />,
    title: "Copropiedades",
    description: "Administra copropiedades, unidades, propietarios y residentes.",
  },
  {
    path: "/cartera",
    element: <CarteraPage />,
    title: "Cartera",
    description: "Consulta saldos por unidad y revisa la carga mensual de cartera.",
  },
  {
    path: "/reservas",
    element: <ReservasPage />,
    title: "Reservas",
    description: "Administra zonas comunes, horarios y solicitudes de reserva.",
  },
  {
    path: "/recordatorios",
    element: <RecordatoriosPage />,
    title: "Recordatorios",
    description: "Configura plantillas y programación de recordatorios por correo.",
  },
  {
    path: "/solicitudes",
    element: <SolicitudesPage />,
    title: "Solicitudes",
    description: "Da seguimiento a peticiones, quejas y reportes de residentes.",
  },
  {
    path: "/asambleas",
    element: <AsambleasPage />,
    title: "Asambleas",
    description: "Convoca asambleas, comparte documentos y revisa la asistencia.",
  },
];

export const residentRoutes: AppRoute[] = [
  {
    path: "/residente",
    element: <InicioResidentePage />,
    title: "Mi comunidad",
    description: "Tu hogar en ResiDesk: reservas, solicitudes y estado de cuenta en un solo lugar.",
  },
  {
    path: "/residente/reservar",
    element: <ReservarPage />,
    title: "Reservar un espacio",
    description: "Elige una zona común, fecha y horario en tu comunidad ResiDesk.",
  },
  {
    path: "/residente/reservas",
    element: <MisReservasPage />,
    title: "Mis reservas",
    description: "Consulta el estado de tus reservas de zonas comunes en ResiDesk.",
  },
  {
    path: "/residente/solicitudes",
    element: <MisSolicitudesPage />,
    title: "Mis solicitudes",
    description: "Comunícate con tu administración y consulta tus solicitudes en ResiDesk.",
  },
  {
    path: "/residente/asambleas",
    element: <AsambleasResidentePage />,
    title: "Asambleas",
    description: "Consulta las asambleas de tu comunidad y confirma tu asistencia en ResiDesk.",
  },
  {
    path: "/residente/cuenta",
    element: <MiCuentaPage />,
    title: "Mi estado de cuenta",
    description: "Consulta el saldo y la fecha de corte de tu unidad en ResiDesk.",
  },
];

export const publicRoutes: AppRoute[] = [
  {
    path: "/",
    element: <LandingPage />,
    title: "ResiDesk para residentes",
    description:
      "Instala ResiDesk y gestiona reservas, solicitudes y asambleas de tu conjunto desde el celular.",
  },
  {
    path: "/acceso",
    element: <AccesoPage />,
    title: "Acceso",
    description: "Accede a tu comunidad y administración en ResiDesk.",
  },
  {
    path: "/registro",
    element: <AccesoPage registration />,
    title: "Registro de residentes",
    description:
      "Únete a tu comunidad ResiDesk con el código de copropiedad entregado por tu administradora.",
  },
  {
    path: "/privacidad",
    element: <PrivacidadPage />,
    title: "Política de privacidad",
    description: "Cómo ResiDesk trata tus datos personales según la Ley 1581 de 2012.",
  },
  {
    path: "/cookies",
    element: <CookiesPage />,
    title: "Política de cookies",
    description: "Las cookies que usa ResiDesk y para qué sirven.",
  },
];
