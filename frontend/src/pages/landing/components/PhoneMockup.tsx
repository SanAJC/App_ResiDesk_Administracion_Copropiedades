import { CalendarDays, FileText, Home, MessageSquare, Users } from "lucide-react";
import logo from "@/assets/app-logo.png";

const ACCESOS = [
  { label: "Reservar", icon: CalendarDays },
  { label: "Solicitar", icon: MessageSquare },
  { label: "Asamblea", icon: Users },
];

const BARRA = [Home, CalendarDays, MessageSquare, Users];

/** Vista ilustrativa de la app, dibujada en código. */
export function PhoneMockup() {
  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-72 rounded-[2.75rem] border-[10px] border-foreground bg-card text-left shadow-2xl"
    >
      <div className="mx-auto h-5 w-28 rounded-b-2xl bg-foreground" />
      <div className="space-y-4 px-4 pb-4 pt-4">
        <div className="flex items-center justify-between">
          <img src={logo} alt="" className="size-8 rounded-lg" />
          <span className="grid size-8 place-items-center rounded-full bg-panel text-[11px] font-semibold">
            LM
          </span>
        </div>
        <div className="rounded-2xl bg-brand p-4">
          <small className="text-[10px] font-medium">TORRE 2 · APTO 504</small>
          <p className="mt-1 text-xl font-semibold">Hola, Laura.</p>
          <p className="text-[11px]">Qué bueno tenerte en casa.</p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ACCESOS.map(({ label, icon: Icon }) => (
            <span
              key={label}
              className="flex flex-col items-center gap-2 rounded-xl bg-panel py-3 text-[10px]"
            >
              <Icon className="size-4" />
              {label}
            </span>
          ))}
        </div>
        <div className="rounded-2xl border border-foreground/10 p-3">
          <small className="text-[10px] text-muted-foreground">Tu próxima reserva</small>
          <p className="text-sm font-semibold">Zona BBQ</p>
          <p className="text-[11px] text-muted-foreground">Domingo · 10:00 a 14:00</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-foreground/10 p-3">
          <FileText className="size-4 text-orange" />
          <span className="text-[11px]">Tu solicitud ya fue respondida</span>
        </div>
      </div>
      <div className="flex justify-around rounded-b-[2rem] border-t border-foreground/10 py-3">
        {BARRA.map((Icon, i) => (
          <Icon key={i} className={i === 0 ? "size-4" : "size-4 text-muted-foreground"} />
        ))}
      </div>
    </div>
  );
}
