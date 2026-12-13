import type { LoginDatos, RegistroDatos, RespuestaUsuario } from "@/types/auth";
import { api } from "./cliente";

export const iniciarSesion = (datos: LoginDatos) =>
  api<RespuestaUsuario>("/auth/login", { metodo: "POST", cuerpo: datos });

export const registrarse = (datos: RegistroDatos) =>
  api("/auth/register", { metodo: "POST", cuerpo: datos });

export const obtenerPerfil = () => api<RespuestaUsuario>("/auth/me");

export const cerrarSesion = () => api("/auth/logout", { metodo: "POST" });
