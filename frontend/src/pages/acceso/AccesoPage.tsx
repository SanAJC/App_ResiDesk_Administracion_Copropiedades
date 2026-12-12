import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Building2, ArrowUpRight, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import logo from "@/assets/app-logo.png";
import {
  accessPreviewSchema,
  recoveryPreviewSchema,
  registrationPreviewSchema,
} from "@/lib/residesk-registration";
import building from "@/assets/edificio.webp";
import { PasswordField } from "./components/PasswordField";

export function AccesoPage({ registration = false }: { registration?: boolean }) {
  const [forgot, setForgot] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean } | null>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const schema = registration
      ? registrationPreviewSchema
      : forgot
        ? recoveryPreviewSchema
        : accessPreviewSchema;
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setFeedback({
        text: parsed.error.issues[0]?.message ?? "Revisa los campos del formulario.",
        error: true,
      });
      return;
    }
    setFeedback({
      error: false,
      text: registration
        ? "Registro de demostración: no se creó una cuenta ni se verificó el código de copropiedad."
        : forgot
          ? "La recuperación aún no está conectada. No se ha enviado ningún correo."
          : "El acceso real aún no está conectado. Puedes entrar a las vistas de demostración.",
    });
  }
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
              <h1>
                {registration ? "Crea tu cuenta" : forgot ? "Recupera tu acceso" : "Hola de nuevo"}
              </h1>
              <p>
                {registration
                  ? "Tu lugar en la comunidad comienza aquí."
                  : forgot
                    ? "Volvamos a tu comunidad."
                    : "Bienvenido a tu comunidad ResiDesk."}
              </p>
            </div>
            <form
              onSubmit={submit}
              onChange={() => {
                if (feedback) setFeedback(null);
              }}
            >
              {registration && (
                <label className="auth-field">
                  <span>Nombre completo</span>
                  <Input
                    name="name"
                    required
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Tu nombre y apellido"
                  />
                </label>
              )}
              <label className="auth-field">
                <span>Correo electrónico</span>
                <Input
                  name="email"
                  type="email"
                  required
                  maxLength={255}
                  autoComplete="email"
                  placeholder="nombre@correo.com"
                />
              </label>
              {registration && (
                <label className="auth-field auth-code-field">
                  <span>
                    <KeyRound />
                    Código de copropiedad
                  </span>
                  <Input
                    name="communityCode"
                    aria-label="Código de copropiedad"
                    required
                    maxLength={64}
                    autoComplete="off"
                    placeholder="Código de tu comunidad"
                    aria-describedby="community-code-help"
                  />
                  <small id="community-code-help">Solicita este código a tu administradora.</small>
                </label>
              )}
              {!forgot && <PasswordField registration={registration} />}
              {registration && <PasswordField confirm registration />}
              {!registration && (
                <Button
                  variant="link"
                  type="button"
                  className="auth-forgot"
                  onClick={() => {
                    setForgot(!forgot);
                    setFeedback(null);
                  }}
                >
                  {forgot ? "Volver al acceso" : "¿Olvidaste tu contraseña?"}
                </Button>
              )}
              <Button type="submit" className="auth-submit">
                {registration
                  ? "Crear cuenta"
                  : forgot
                    ? "Consultar recuperación"
                    : "Iniciar sesión"}
                <ArrowUpRight />
              </Button>
              {feedback && (
                <p
                  className={`auth-feedback ${feedback.error ? "text-destructive" : ""}`}
                  role={feedback.error ? "alert" : "status"}
                >
                  {feedback.text}
                </p>
              )}
            </form>
            <p className="auth-switch">
              {registration ? "¿Ya tienes una cuenta?" : "¿Aún no tienes una cuenta?"}{" "}
              <Button variant="link" asChild>
                <Link to={registration ? "/acceso" : "/registro"}>
                  {registration ? "Inicia sesión" : "Regístrate"}
                </Link>
              </Button>
            </p>
            <div className="auth-divider">
              <span>Demostración</span>
            </div>
            <div className="auth-demo-links">
              <Button variant="outline" asChild>
                <Link to="/panel">
                  Administración
                  <ArrowUpRight />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/residente">
                  Residente
                  <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
          <footer className="auth-footer">
            <span>ResiDesk © 2026</span>
            <span>Privacidad y tratamiento de datos</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
