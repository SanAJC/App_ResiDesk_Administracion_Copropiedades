import { Link, Navigate } from "react-router-dom";
import { Building2, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSesion } from "@/context/SesionContext";
import { inicioPorRol } from "@/lib/sesion";
import logo from "@/assets/app-logo.png";
import building from "@/assets/edificio.webp";
import { LoginForm } from "./components/LoginForm";
import { RegisterForm } from "./components/RegisterForm";

export function AccesoPage({ registration = false }: { registration?: boolean }) {
  const { usuario } = useSesion();
  const inicio = usuario && inicioPorRol(usuario.rol);
  const cerrada = usuario !== null && !inicio;

  if (inicio) return <Navigate to={inicio} replace />;

  return (
    <main className={`auth-page ${registration ? "auth-registration" : ""}`}>
      <div className="auth-backdrop" aria-hidden="true">
        <img src={building} alt="" />
      </div>
      <div className="auth-layout">
        <section className="auth-visual" aria-label="Comunidad ResiDesk">
          <div className="auth-visual-top">
            <span>
              <Building2 />
              Tu comunidad
            </span>
            <Button variant="outline" size="sm" asChild>
              <Link to={registration ? "/acceso" : "/registro"}>
                {registration ? "Inicia sesión" : "Únete"}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <div className="auth-visual-copy">
            <p>UN LUGAR PARA CONECTAR</p>
            <h2>
              Tu comunidad.
              <br />
              Más cerca.
            </h2>
          </div>
          <div className="auth-visual-bottom">
            <div className="auth-community-mark">
              <Building2 />
            </div>
            <div>
              <strong>La vida en comunidad</strong>
              <span>Un espacio para todos.</span>
            </div>
            <span className="auth-visual-number">01 / 01</span>
          </div>
        </section>
        <section className="auth-form-side">
          <header className="auth-header">
            <Link to="/" className="auth-brand">
              <img src={logo} alt="" />
              <span>ResiDesk</span>
            </Link>
            <span className="auth-locale">CO · ES</span>
          </header>
          <div className="auth-form-content">
            <div className="auth-title">
              <h1>{registration ? "Crea tu cuenta" : "Hola de nuevo"}</h1>
              <p>
                {registration
                  ? "Tu lugar en la comunidad comienza aquí."
                  : "Bienvenido a tu comunidad ResiDesk."}
              </p>
            </div>
            {cerrada ? (
              <p className="auth-feedback" role="alert">
                Tu cuenta aún no tiene acceso. Comunícate con la administración.
              </p>
            ) : registration ? (
              <RegisterForm />
            ) : (
              <LoginForm />
            )}
            <p className="auth-switch">
              {registration ? "¿Ya tienes una cuenta?" : "¿Aún no tienes una cuenta?"}{" "}
              <Button variant="link" asChild>
                <Link to={registration ? "/acceso" : "/registro"}>
                  {registration ? "Inicia sesión" : "Regístrate"}
                </Link>
              </Button>
            </p>
          </div>
          <footer className="auth-footer">
            <span>ResiDesk © 2026</span>
            <Link to="/privacidad" className="underline">
              Privacidad y tratamiento de datos
            </Link>
          </footer>
        </section>
      </div>
    </main>
  );
}
