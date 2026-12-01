import { createContext, useContext, useState, type ReactNode } from 'react';
import { properties, type Booking, type RequestItem } from '@/lib/residesk';

function useDemoState() {
  const [property, setProperty] = useState('all');
  const [communities, setCommunities] = useState(properties);
  const [bookings, setBookings] = useState<Booking[]>([
    { id: 'R-1042', zone: 'Salón social', date: '2026-11-28', time: '14:00 – 18:00', unit: 'T2-504', status: 'Pendiente', property: 'alameda' },
    { id: 'R-1041', zone: 'Zona BBQ', date: '2026-11-29', time: '10:00 – 14:00', unit: 'T1-302', status: 'Confirmada', property: 'alameda' },
    { id: 'R-1040', zone: 'Cancha múltiple', date: '2026-11-30', time: '08:00 – 10:00', unit: 'T3-201', status: 'Confirmada', property: 'olivos' },
  ]);
  const [requests, setRequests] = useState<RequestItem[]>([
    { id: 'PQ-0087', title: 'Filtración en parqueadero', category: 'Reporte de daño', property: 'alameda', unit: 'T2-504', status: 'Radicada', description: 'Hay una filtración junto al parqueadero 42. Solicito revisión del área.' },
    { id: 'PQ-0086', title: 'Ruido fuera de horario', category: 'Queja', property: 'olivos', unit: 'T1-302', status: 'En gestión', description: 'Se reporta ruido después de las 10 de la noche en la torre 1.' },
    { id: 'PQ-0085', title: 'Iluminación del sendero', category: 'Sugerencia', property: 'bosque', unit: 'C-018', status: 'Respondida', description: 'Propuesta para mejorar la iluminación del sendero peatonal.' },
  ]);
  return { property, setProperty, communities, setCommunities, bookings, setBookings, requests, setRequests };
}
const DemoContext = createContext<ReturnType<typeof useDemoState> | null>(null);
export function DemoProvider({ children }: { children: ReactNode }) { return <DemoContext.Provider value={useDemoState()}>{children}</DemoContext.Provider>; }
export function useDemo() { const context = useContext(DemoContext); if (!context) throw new Error('DemoProvider required'); return context; }