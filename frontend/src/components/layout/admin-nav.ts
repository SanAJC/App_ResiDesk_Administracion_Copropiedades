import {
  LayoutDashboard,
  Building2,
  Wallet,
  CalendarDays,
  Mail,
  MessageSquare,
  Users,
} from "lucide-react";

export const nav = [
  { to: "/panel", label: "Panel general", icon: LayoutDashboard },
  { to: "/copropiedades", label: "Copropiedades", icon: Building2 },
  { to: "/cartera", label: "Cartera", icon: Wallet },
  { to: "/reservas", label: "Reservas", icon: CalendarDays },
  { to: "/recordatorios", label: "Recordatorios", icon: Mail },
  { to: "/solicitudes", label: "Solicitudes", icon: MessageSquare },
  { to: "/asambleas", label: "Asambleas", icon: Users },
] as const;
