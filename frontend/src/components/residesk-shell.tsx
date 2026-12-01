import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Building2, Wallet, CalendarDays, Mail, MessageSquare, Users, ArrowUpRight, LogOut, Bell, ChevronDown, PanelLeftClose, PanelLeftOpen, MoreHorizontal, Search } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDemo } from './residesk-context';
import appLogo from '@/assets/app-logo.png';
import buildingAsset from '@/assets/Build-Hero.webp';
import { ResidentShell } from './residesk-resident';

const nav = [
  { to: '/', label: 'Panel general', icon: LayoutDashboard }, { to: '/copropiedades', label: 'Copropiedades', icon: Building2 },
  { to: '/cartera', label: 'Cartera', icon: Wallet }, { to: '/reservas', label: 'Reservas', icon: CalendarDays },
  { to: '/recordatorios', label: 'Recordatorios', icon: Mail }, { to: '/solicitudes', label: 'Solicitudes', icon: MessageSquare },
  { to: '/asambleas', label: 'Asambleas', icon: Users },
] as const;

export function Shell({ children }: { children: ReactNode }) {
  const { property, setProperty, communities, requests } = useDemo();
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const pathname = useLocation().pathname;
  if (pathname === '/acceso' || pathname === '/registro') return children;
  if (pathname === '/residente' || pathname.startsWith('/residente/')) return <ResidentShell>{children}</ResidentShell>;
  const resident = pathname === '/residente';
  const dashboard = pathname === '/';
  return <div className={`app-layout ${collapsed ? 'sidebar-collapsed' : ''}`}>
    <aside className="workspace-sidebar">
      <div className="workspace-rail">
        <Link to="/" className="rail-logo" title="ResiDesk"><img src={appLogo} alt="ResiDesk"/></Link>
        <nav aria-label="Accesos rápidos">{nav.map(({ to, label, icon: Icon }) => <Button key={to} size="icon" variant="ghost" asChild className={pathname === to ? 'rail-active' : ''} title={label}><Link to={to} aria-label={label} aria-current={pathname === to ? 'page' : undefined}><Icon/></Link></Button>)}</nav>
        <div className="rail-bottom"><Button variant="ghost" size="icon" title="Portal de residentes" asChild><Link to="/residente" aria-label="Portal de residentes"><Users/></Link></Button><Button variant="ghost" size="icon" title="Pantalla de acceso" asChild><Link to="/acceso" aria-label="Pantalla de acceso"><LogOut/></Link></Button><span className="initials bg-brand">MA</span></div>
      </div>
      <div className="workspace-panel">
        <div className="workspace-heading"><div className="flex justify-between items-center"><Link to="/" className="workspace-brand">ResiDesk</Link><Button variant="ghost" size="icon" title="Contraer menú" aria-label="Contraer menú" onClick={() => setCollapsed(true)}><PanelLeftClose className="size-4"/></Button></div><div className="workspace-search"><Search className="size-3.5"/><Input aria-label="Buscar copropiedades en el menú" placeholder="Buscar copropiedades…" value={search} onChange={e => setSearch(e.target.value)}/></div></div>
        <nav className="workspace-section" aria-label="Administración"><div className="workspace-section-title"><span>Administración</span><span>07</span></div>{nav.map(({to,label,icon:Icon}) => <Button variant="ghost" asChild key={to} className={`workspace-nav ${pathname===to ? 'workspace-nav-current' : ''}`}><Link to={to} aria-current={pathname===to ? 'page' : undefined}><Icon/>{label}{to==='/solicitudes'&&<span className="nav-counter">{requests.filter(r=>r.status!=='Cerrada').length}</span>}</Link></Button>)}</nav>
        <section className="workspace-section property-section"><div className="workspace-section-title"><span>Copropiedades</span><span>{communities.length}</span></div>{communities.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())).map(p=><Button key={p.id} variant="ghost" className={`property-nav ${property===p.id ? 'property-nav-current' : ''}`} onClick={()=>setProperty(property===p.id?'all':p.id)}><span className="property-nav-image"><img src={buildingAsset} alt=""/></span><span><strong>{p.name}</strong><small>{p.city} · {p.units} unidades</small></span><ChevronDown className="size-3 ml-auto"/></Button>)}<Button variant="ghost" asChild className="workspace-nav resident-nav"><Link to="/residente"><ArrowUpRight/>Portal de residentes</Link></Button></section>
        <div className="workspace-account"><span className="initials bg-brand">MA</span><div><strong>María Alejandra</strong><small>Administradora</small></div><Button size="icon" variant="ghost" title="Pantalla de acceso" asChild><Link to="/acceso" aria-label="Abrir pantalla de acceso"><LogOut className="size-4"/></Link></Button></div>
      </div>
    </aside>
    <div className="app-main"><header className="app-topbar"><div className="topbar-title"><Button size="icon" variant="ghost" className="menu-expand" title={collapsed?'Expandir menú':'Contraer menú'} aria-label={collapsed?'Expandir menú':'Contraer menú'} onClick={()=>setCollapsed(!collapsed)}>{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}</Button><span>{dashboard ? 'Resumen de copropiedades' : resident ? 'Portal de residentes' : nav.find(n=>n.to===pathname)?.label}</span></div><div className="flex items-center gap-2"><select aria-label="Filtrar por copropiedad" value={property} onChange={e => setProperty(e.target.value)} className="community-select"><option value="all">Todas las copropiedades</option>{communities.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Button size="icon" variant="ghost" title="Ver solicitudes pendientes" asChild><Link to="/solicitudes" aria-label="Ver solicitudes pendientes"><Bell/></Link></Button><span className="initials bg-panel hidden sm:grid">MA</span></div></header><main className={`page-content ${dashboard?'dashboard-content':''}`}>{children}</main><footer className="app-footer"><span>ResiDesk © 2026</span><span>Datos de ejemplo · No se envían correos</span></footer></div>
  </div>;
}
export function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) { return <div className="page-title"><div><p className="eyebrow mb-2">RESIDESK / ADMINISTRACIÓN</p><h1>{title}</h1><p className="text-muted-foreground text-sm mt-2">{subtitle}</p></div>{action}</div>; }
export function PropertyBanner() {
  const { communities, property } = useDemo();
  const selected = communities.find(p => p.id === property) ?? communities[0];
  return <section className="property-banner original-banner"><img src={buildingAsset} alt="Edificio residencial con balcones amarillos"/><div className="banner-content"><h1>{selected?.name ?? 'Mis copropiedades'}</h1><p>{selected?.address} · {selected?.city}</p><p className="banner-unit-count">{selected?.units} unidades · Comunidad residencial</p><div className="banner-team"><span>Administración</span><div className="flex items-center gap-2"><span className="team-avatar">MA</span><span className="team-avatar team-avatar-secondary">AC</span><span className="team-avatar team-avatar-tertiary">LM</span><Button variant="ghost" size="sm" asChild><Link to="/copropiedades">Ver comunidad<ArrowUpRight className="size-3"/></Link></Button></div></div></div><div className="banner-actions"><Button variant="ghost" size="icon" asChild title="Ver copropiedad"><Link to="/copropiedades" aria-label="Ver copropiedad"><ArrowUpRight/></Link></Button><Button variant="ghost" size="icon" asChild title="Ver reservas"><Link to="/reservas" aria-label="Ver reservas"><CalendarDays/></Link></Button><Button variant="ghost" size="icon" asChild title="Más información de la comunidad"><Link to="/copropiedades" aria-label="Más información de la comunidad"><MoreHorizontal/></Link></Button></div></section>;
}
export function Status({ children }: { children: string }) { return <span className={`status ${['Confirmada','Respondida','Entregado','Al día','Activa','Cerrada'].includes(children) ? 'status-success' : ['Rechazada','Vencida','En mora','Rebotado'].includes(children) ? 'status-danger' : 'status-pending'}`}><span/>{children}</span>; }
