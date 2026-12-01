import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, CalendarDays, MessageSquare, Wallet, ArrowUpRight, ArrowLeft, LogOut, Plus, Check, Building2, Flame, Trophy } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { useDemo } from './residesk-context';
import { Status } from './residesk-shell';
import { Field, Modal, AvailabilityCalendar, zones } from './residesk-common';
import { money } from '@/lib/residesk';
import logo from '@/assets/app-logo.png';
import building from '@/assets/Build-Hero.webp';

const navigation = [
  { to: '/residente', label: 'Inicio', icon: Home },
  { to: '/residente/reservas', label: 'Mis reservas', icon: CalendarDays },
  { to: '/residente/solicitudes', label: 'Mis solicitudes', icon: MessageSquare },
  { to: '/residente/cuenta', label: 'Mi cuenta', icon: Wallet },
] as const;

export function ResidentShell({ children }: { children: ReactNode }) {
  const pathname = useLocation().pathname;
  return <div className="resident-app"><header className="resident-topbar"><Link to="/residente" className="auth-brand"><img src={logo} alt=""/>ResiDesk<span className="resident-label">Residentes</span></Link><div className="resident-identity"><span className="initials bg-brand">LM</span><span>Laura Martínez<small>Alameda del Parque · T2-504</small></span><Button variant="ghost" size="icon" asChild title="Volver al acceso"><Link to="/acceso" aria-label="Volver al acceso"><LogOut/></Link></Button></div></header><nav className="resident-navigation" aria-label="Mi comunidad">{navigation.map(({ to, label, icon: Icon }) => <Button key={to} variant="ghost" asChild className={pathname === to ? 'resident-nav-active' : ''}><Link to={to} aria-current={pathname === to ? 'page' : undefined}><Icon/>{label}</Link></Button>)}</nav><main className="resident-content">{children}</main><footer className="resident-footer">ResiDesk © 2026 · Comunidad de demostración · Los datos no se guardan al recargar.</footer></div>;
}

export function ResidentHome() {
  const { bookings, requests } = useDemo();
  const next = bookings.find(b => b.property === 'alameda' && b.unit === 'T2-504' && !['Cancelada', 'Rechazada'].includes(b.status));
  return <><section className="resident-welcome"><img src={building} alt="Edificio de la comunidad"/><div><p className="eyebrow">ALAMEDA DEL PARQUE · T2-504</p><h1>Hola, Laura.</h1><p>Qué bueno tenerte en casa.</p><Button asChild><Link to="/residente/reservar"><Plus/>Reservar una zona</Link></Button></div></section><div className="resident-home-grid"><section className="resident-overview"><div className="resident-section-heading"><CalendarDays/><h2>Tu próxima reserva</h2></div>{next ? <><Status>{next.status}</Status><h3>{next.zone}</h3><p>{next.date.split('-').reverse().join('/')} · {next.time}</p><Button variant="link" asChild><Link to="/residente/reservas">Ver mis reservas<ArrowUpRight/></Link></Button></> : <p>Aún no tienes reservas activas.</p>}</section><section className="resident-overview"><div className="resident-section-heading"><Wallet/><h2>Tu estado de cuenta</h2></div><Status>En mora</Status><h3>{money(1250000)}</h3><p>Saldo pendiente · Corte 30 nov. 2026</p><Button variant="link" asChild><Link to="/residente/cuenta">Consultar cuenta<ArrowUpRight/></Link></Button></section></div><section className="resident-contact"><div><MessageSquare/><div><h2>¿Algo necesita atención?</h2><p>{requests.filter(r => r.property === 'alameda' && r.unit === 'T2-504' && r.status !== 'Cerrada').length} solicitudes abiertas con tu administración</p></div></div><Button variant="outline" asChild><Link to="/residente/solicitudes">Mis solicitudes<ArrowUpRight/></Link></Button></section></>;
}

export function ResidentBooking() {
  const { bookings, setBookings } = useDemo();
  const [zone, setZone] = useState<string | null>(null);
  const [date, setDate] = useState('2026-11-28');
  const [time, setTime] = useState('10:00 – 14:00');
  const [confirm, setConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [done, setDone] = useState(false);
  const chosen = zones.find(z => z.name === zone);
  const slots = zone === 'Cancha múltiple' ? ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00'] : ['10:00 – 14:00', '14:00 – 18:00'];
  const taken = bookings.some(b => b.property === 'alameda' && b.zone === zone && b.date === date && b.time === time && !['Cancelada', 'Rechazada'].includes(b.status));
  const total = (chosen?.price ?? 0) + (chosen?.deposit ?? 0);
  if (done) return <section className="resident-success"><span><Check/></span><h1>Solicitud recibida</h1><p>{zone} · {date.split('-').reverse().join('/')} · {time}</p><Status>Pendiente</Status><p>Tu reserva de ejemplo espera aprobación de la administración.</p><Button asChild><Link to="/residente/reservas">Ver mis reservas<ArrowUpRight/></Link></Button></section>;
  return <><div className="resident-page-heading"><Button variant="ghost" size="icon" title={zone ? 'Cambiar zona' : 'Volver al inicio'} onClick={zone ? () => setZone(null) : undefined} asChild={!zone}>{zone ? <ArrowLeft/> : <Link to="/residente"><ArrowLeft/></Link>}</Button><div><p className="eyebrow">{zone ? '02 / FECHA Y HORARIO' : '01 / ELIGE TU ZONA'}</p><h1>Reserva un espacio</h1></div></div>{!chosen ? <div className="resident-space-grid">{zones.map((z, i) => { const Icon = i === 0 ? Building2 : i === 1 ? Flame : Trophy; return <article className="resident-space" key={z.name}><div className={`zone-art zone-${z.kind}`}><Icon/></div><div className="resident-space-details"><h2>{z.name}</h2><p>{z.desc}</p><div className="resident-space-meta"><span>{z.capacity} personas</span><span>{z.duration}</span></div><strong>{z.price ? money(z.price) : 'Sin costo'}<small> / reserva</small></strong><Button onClick={() => { setZone(z.name); setTime(z.kind === 'court' ? '08:00 – 10:00' : '10:00 – 14:00'); }}>Elegir {z.name}<ArrowUpRight/></Button></div></article>; })}</div> : <div className="resident-booking-layout"><section className="resident-calendar"><h2>¿Cuándo quieres ir?</h2><AvailabilityCalendar selected={date} onSelect={setDate} bookings={bookings.filter(b => b.property === 'alameda' && b.zone === zone)}/></section><section className="resident-booking-summary"><p className="eyebrow">{chosen.name.toUpperCase()}</p><h2>Tu reserva</h2><Field label="Fecha"><Input type="date" min="2026-11-23" required value={date} onChange={e => setDate(e.target.value)}/></Field><Field label="Horario"><select className="form-select" value={time} onChange={e => setTime(e.target.value)}>{slots.map(s => <option key={s}>{s}</option>)}</select></Field><dl className="booking-prices"><div><dt>Reserva</dt><dd>{money(chosen.price)}</dd></div><div><dt>Depósito</dt><dd>{money(chosen.deposit)}</dd></div><div><dt>Total</dt><dd>{money(total)}</dd></div></dl><p className="text-sm text-muted-foreground mb-4">La administración revisará tu solicitud.</p>{taken && <p role="alert" className="text-destructive text-sm mb-4">Este horario está ocupado. Elige otro turno.</p>}<Button className="w-full" disabled={taken || !date || date < '2026-11-23'} onClick={() => { setAccepted(false); setConfirm(true); }}>Revisar reserva<ArrowUpRight/></Button></section></div>}<Modal title="Confirmar tu reserva" open={confirm} onClose={() => setConfirm(false)}><p>{zone} · {date} · {time}</p><p>Total: <strong>{money(total)}</strong></p><label className="flex items-start gap-3 text-sm"><Checkbox checked={accepted} onCheckedChange={v => setAccepted(v === true)}/>Acepto las reglas de la zona y el tratamiento de mis datos para esta reserva.</label><Button disabled={!accepted || taken} onClick={() => { if (!zone || !accepted || taken) return; setBookings(prev => [...prev, { id: `R-${1042 + prev.length}`, zone, date, time, unit: 'T2-504', property: 'alameda', status: 'Pendiente' }]); setConfirm(false); setDone(true); }}>Confirmar solicitud de ejemplo</Button></Modal></>;
}

export function ResidentReservations() {
  const { bookings, setBookings } = useDemo();
  const [cancel, setCancel] = useState<string | null>(null);
  const mine = bookings.filter(b => b.property === 'alameda' && b.unit === 'T2-504');
  return <><div className="resident-page-heading"><h1>Mis reservas</h1><Button asChild><Link to="/residente/reservar"><Plus/>Nueva reserva</Link></Button></div><div className="resident-list">{mine.map(b => <article className="resident-list-item" key={b.id}><span className="resident-list-icon"><CalendarDays/></span><div><h2>{b.zone}</h2><p>{b.date.split('-').reverse().join('/')} · {b.time}</p><small>{b.id}</small></div><Status>{b.status}</Status>{!['Cancelada', 'Rechazada'].includes(b.status) && <Button variant="ghost" onClick={() => setCancel(b.id)}>Cancelar</Button>}</article>)}</div>{!mine.length && <p className="empty-state">Aún no tienes reservas.</p>}<Modal title="¿Cancelar esta reserva?" open={!!cancel} onClose={() => setCancel(null)}><p>El turno volverá a estar disponible en esta demostración.</p><Button variant="destructive" onClick={() => { setBookings(prev => prev.map(b => b.id === cancel ? { ...b, status: 'Cancelada' } : b)); setCancel(null); }}>Sí, cancelar reserva</Button></Modal></>;
}

export function ResidentRequests() {
  const { requests, setRequests } = useDemo();
  const [open, setOpen] = useState(false);
  return <><div className="resident-page-heading"><h1>Mis solicitudes</h1><Button onClick={() => setOpen(true)}><Plus/>Nueva solicitud</Button></div><div className="resident-list">{requests.filter(r => r.property === 'alameda' && r.unit === 'T2-504').map(r => <article className="resident-list-item" key={r.id}><span className="resident-list-icon"><MessageSquare/></span><div><h2>{r.title}</h2><p>{r.description}</p><small>{r.id} · {r.category}</small></div><Status>{r.status}</Status></article>)}</div><Modal title="Nueva solicitud" open={open} onClose={() => setOpen(false)}><form className="form-grid" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); setRequests(prev => [...prev, { id: `PQ-${String(88 + prev.length).padStart(4, '0')}`, title: String(f.get('title')), category: String(f.get('category')), description: String(f.get('description')), property: 'alameda', unit: 'T2-504', status: 'Radicada' }]); setOpen(false); toast.success('Solicitud de ejemplo recibida. No se envió correo.'); }}><Field label="Categoría"><select name="category" className="form-select">{['Petición', 'Queja', 'Reclamo', 'Sugerencia', 'Reporte de daño'].map(c => <option key={c}>{c}</option>)}</select></Field><Field label="Asunto"><Input name="title" required/></Field><Field label="¿Qué ocurrió?"><Textarea name="description" required rows={4}/></Field><Field label="Fotos adjuntas"><Input type="file" accept="image/*" multiple/></Field><label className="flex items-start gap-2 text-sm"><input type="checkbox" required/>Autorizo el tratamiento de mis datos para atender esta solicitud.</label><Button type="submit">Enviar solicitud de ejemplo</Button></form></Modal></>;
}

export function ResidentAccount() {
  return <><div className="resident-page-heading"><h1>Mi estado de cuenta</h1><span className="text-muted-foreground text-sm">Unidad T2-504</span></div><section className="resident-balance"><div><p className="eyebrow">SALDO PENDIENTE</p><h2>{money(1250000)}</h2><Status>En mora</Status></div><dl><div><dt>Concepto</dt><dd>Cuota de administración</dd></div><div><dt>Fecha de corte</dt><dd>30 noviembre 2026</dd></div><div><dt>Días de mora</dt><dd>60 días</dd></div></dl></section><p className="notice">Saldo de ejemplo. Consulta con tu administración los medios y referencias de pago.</p></>;
}