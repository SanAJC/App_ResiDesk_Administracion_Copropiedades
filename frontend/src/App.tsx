import { useEffect, type ComponentType } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { DemoProvider } from '@/components/residesk-context';
import { Shell } from '@/components/residesk-shell';
import { Toaster } from '@/components/ui/sonner';
import { usePageHead } from '@/lib/page-head';
import { DashboardPage, PortfolioPage, AssembliesPage, CommunitiesPage, RemindersPage, ReservationsPage, RequestsPage } from '@/components/residesk-pages';
import { LoginPage } from '@/components/residesk-login';
import { ResidentHome, ResidentAccount, ResidentBooking, ResidentReservations, ResidentRequests } from '@/components/residesk-resident';

const RegistrationPage = () => <LoginPage registration />;

const pages: { path: string; component: ComponentType; title: string; description: string }[] = [
  { path: '/', component: DashboardPage, title: 'Panel general', description: 'Resumen de copropiedades, cartera, reservas y solicitudes en ResiDesk.' },
  { path: '/copropiedades', component: CommunitiesPage, title: 'Copropiedades', description: 'Administra copropiedades, unidades, propietarios y residentes.' },
  { path: '/cartera', component: PortfolioPage, title: 'Cartera', description: 'Consulta saldos por unidad y revisa la carga mensual de cartera.' },
  { path: '/reservas', component: ReservationsPage, title: 'Reservas', description: 'Administra zonas comunes, horarios y solicitudes de reserva.' },
  { path: '/recordatorios', component: RemindersPage, title: 'Recordatorios', description: 'Configura plantillas y programación de recordatorios por correo.' },
  { path: '/solicitudes', component: RequestsPage, title: 'Solicitudes', description: 'Da seguimiento a peticiones, quejas y reportes de residentes.' },
  { path: '/asambleas', component: AssembliesPage, title: 'Asambleas', description: 'Prepara convocatorias y revisa el seguimiento de las asambleas.' },
  { path: '/acceso', component: LoginPage, title: 'Acceso', description: 'Accede a tu comunidad y administración en ResiDesk.' },
  { path: '/registro', component: RegistrationPage, title: 'Registro de residentes', description: 'Únete a tu comunidad ResiDesk con el código de copropiedad entregado por tu administradora.' },
  { path: '/residente', component: ResidentHome, title: 'Mi comunidad', description: 'Tu hogar en ResiDesk: reservas, solicitudes y estado de cuenta en un solo lugar.' },
  { path: '/residente/reservar', component: ResidentBooking, title: 'Reservar un espacio', description: 'Elige una zona común, fecha y horario en tu comunidad ResiDesk.' },
  { path: '/residente/reservas', component: ResidentReservations, title: 'Mis reservas', description: 'Consulta el estado de tus reservas de zonas comunes en ResiDesk.' },
  { path: '/residente/solicitudes', component: ResidentRequests, title: 'Mis solicitudes', description: 'Comunícate con tu administración y consulta tus solicitudes en ResiDesk.' },
  { path: '/residente/cuenta', component: ResidentAccount, title: 'Mi estado de cuenta', description: 'Consulta el saldo y la fecha de corte de tu unidad en ResiDesk.' },
];

function Page({ component: Component, title, description }: { component: ComponentType; title: string; description: string }) {
  usePageHead({ title, description });
  return <Component />;
}

function NotFound() {
  usePageHead({ title: 'Página no encontrada', description: 'La página que buscas no existe.' });
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página no encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">La página que buscas no existe o fue movida.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <DemoProvider>
      <ScrollToTop />
      <Shell>
        <Routes>
          {pages.map(p => <Route key={p.path} path={p.path} element={<Page {...p} />} />)}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Shell>
      <Toaster />
    </DemoProvider>
  );
}
