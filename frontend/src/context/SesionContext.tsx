import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import * as authApi from "@/api/auth";
import { ApiError, avisarSesionPerdida } from "@/api/cliente";
import type { LoginDatos, RegistroDatos, Usuario } from "@/types/auth";

type Estado = "cargando" | "lista" | "error";

type Sesion = {
  estado: Estado;
  usuario: Usuario | null;
  cargar: () => void;
  reintentar: () => void;
  entrar: (datos: LoginDatos) => Promise<void>;
  registrar: (datos: RegistroDatos) => Promise<void>;
  salir: () => Promise<void>;
};

const SesionContext = createContext<Sesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("cargando");
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const consultada = useRef(false);

  useEffect(() => avisarSesionPerdida(() => setUsuario(null)), []);

  const acciones = useMemo(() => {
    const cargar = () => {
      if (consultada.current) return;
      consultada.current = true;
      authApi
        .obtenerPerfil()
        .then(({ user }) => {
          setUsuario(user);
          setEstado("lista");
        })
        .catch((error) => {
          const sinSesion = error instanceof ApiError && error.status === 401;
          setEstado(sinSesion ? "lista" : "error");
        });
    };

    const entrar = async (datos: LoginDatos) => {
      const { user } = await authApi.iniciarSesion(datos);
      consultada.current = true;
      setUsuario(user);
      setEstado("lista");
    };

    return {
      cargar,
      entrar,
      reintentar: () => {
        consultada.current = false;
        setEstado("cargando");
        cargar();
      },
      registrar: async (datos: RegistroDatos) => {
        await authApi.registrarse(datos);
        await entrar({ email: datos.email, password: datos.password });
      },
      salir: async () => {
        await authApi.cerrarSesion().catch((error) => {
          // Si la sesión ya no existía, igual se sale
          if (!(error instanceof ApiError && error.status === 401)) throw error;
        });
        setUsuario(null);
      },
    };
  }, []);

  const valor = useMemo(() => ({ estado, usuario, ...acciones }), [estado, usuario, acciones]);

  return <SesionContext.Provider value={valor}>{children}</SesionContext.Provider>;
}

export function useSesion() {
  const sesion = useContext(SesionContext);
  if (!sesion) throw new Error("useSesion debe usarse dentro de SesionProvider");
  const { cargar } = sesion;

  // Se consulta solo cuando una vista la necesita: la landing no llama al backend
  useEffect(() => cargar(), [cargar]);

  return sesion;
}
