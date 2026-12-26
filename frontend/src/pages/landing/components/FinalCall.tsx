import { Link } from "react-router-dom";
import torre from "@/assets/access-residential-building.jpg";
import { InstallButton } from "./InstallButton";

export function FinalCall() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16">
      <div className="relative isolate overflow-hidden rounded-[2.5rem] bg-foreground p-8 sm:p-12">
        <img
          src={torre}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 size-full object-cover opacity-30 grayscale"
        />
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-center">
          <h2 className="max-w-md text-4xl font-medium leading-tight text-card sm:text-5xl">
            Tu comunidad, más cerca
          </h2>
          <div className="w-full rounded-3xl bg-card p-6 md:w-80">
            <p className="text-center font-semibold">Empieza hoy</p>
            <p className="mb-5 mt-1 text-center text-sm text-muted-foreground">
              Instala la app y crea tu cuenta.
            </p>
            <InstallButton className="w-full" />
            <Link to="/registro" className="mt-3 block text-center text-sm font-medium underline">
              Registrarme en el navegador
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
