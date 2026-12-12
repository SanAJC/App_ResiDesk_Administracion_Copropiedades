import { Link } from "react-router-dom";
import { CalendarCheck, Smartphone, Users } from "lucide-react";
import edificio from "@/assets/edificio.webp";
import { InstallButton } from "./InstallButton";
import { PhoneMockup } from "./PhoneMockup";

const AVISO =
  "absolute z-20 flex items-center gap-3 rounded-2xl border border-foreground/10 bg-card px-4 py-3 text-left shadow-xl";

export function Hero() {
  return (
    <section className="relative mx-auto max-w-6xl px-5 pt-14 text-center sm:pt-20">
      <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">
        Tu conjunto,
        <span className="mt-1 flex items-center justify-center gap-3">
          <span className="hidden size-14 place-items-center rounded-full bg-brand/40 sm:grid">
            <Smartphone className="size-7" />
          </span>
          <span className="bg-[linear-gradient(transparent_62%,var(--brand)_62%)] px-1">
            en tu celular
          </span>
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
        Reserva las zonas comunes, envía tus solicitudes y confirma tu asistencia a las asambleas
        sin llamar ni hacer fila en la administración.
      </p>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <InstallButton />
        <Link
          to="/acceso"
          className="inline-flex h-12 items-center rounded-xl border border-foreground/20 px-6 text-sm font-semibold hover:bg-panel"
        >
          Ya la tengo, iniciar sesión
        </Link>
      </div>

      <div className="relative mt-24 flex justify-center">
        <img
          src={edificio}
          alt=""
          width={1100}
          height={733}
          className="absolute bottom-24 left-1/2 w-[32rem] max-w-none -translate-x-1/2 sm:w-[44rem]"
        />
        <div className={`${AVISO} left-0 top-24 hidden md:flex lg:left-20`}>
          <span className="grid size-10 place-items-center rounded-full bg-emerald/15 text-emerald">
            <CalendarCheck className="size-5" />
          </span>
          <span>
            <strong className="block text-sm font-semibold">Reserva aprobada</strong>
            <small className="text-muted-foreground">Salón social · sábado</small>
          </span>
        </div>
        <div className={`${AVISO} right-0 top-52 hidden md:flex lg:right-20`}>
          <span className="grid size-10 place-items-center rounded-full bg-orange/15 text-orange">
            <Users className="size-5" />
          </span>
          <span>
            <strong className="block text-sm font-semibold">Asamblea ordinaria</strong>
            <small className="text-muted-foreground">Confirma tu asistencia</small>
          </span>
        </div>
        <PhoneMockup />
      </div>
    </section>
  );
}
