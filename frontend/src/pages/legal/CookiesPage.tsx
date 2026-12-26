import { FECHA_POLITICA } from "@/lib/responsable";
import { LegalLayout } from "./components/LegalLayout";
import { Seccion } from "./components/Seccion";

const COOKIES = [
  { nombre: "access_token", para: "Mantener tu sesión iniciada", dura: "15 minutos" },
  { nombre: "refresh_token", para: "Renovar tu sesión sin pedirte la clave", dura: "7 días" },
  { nombre: "sidebar_state", para: "Recordar si el menú lateral está abierto (solo administración)", dura: "7 días" },
];

export function CookiesPage() {
  return (
    <LegalLayout titulo="Política de cookies" actualizado={FECHA_POLITICA}>
      <Seccion titulo="¿Qué son?">
        <p>
          Son pequeños archivos que el navegador guarda para que la plataforma funcione y recuerde
          cosas básicas entre una visita y otra.
        </p>
      </Seccion>

      <Seccion titulo="Las que usamos">
        <p>
          ResiDesk solo usa cookies necesarias para funcionar. No usamos cookies de publicidad, de
          analítica ni de terceros.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/15">
                <th className="py-2 pr-4">Cookie</th>
                <th className="py-2 pr-4">Para qué sirve</th>
                <th className="py-2">Dura</th>
              </tr>
            </thead>
            <tbody>
              {COOKIES.map((cookie) => (
                <tr key={cookie.nombre} className="border-b border-foreground/10">
                  <td className="py-2 pr-4 font-mono">{cookie.nombre}</td>
                  <td className="py-2 pr-4">{cookie.para}</td>
                  <td className="py-2">{cookie.dura}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Las dos de sesión son <em>httpOnly</em>: ni la página ni terceros pueden leerlas. Además
          guardamos en el navegador (almacenamiento local) un aviso de que ya viste este mensaje de
          cookies.
        </p>
      </Seccion>

      <Seccion titulo="Cómo desactivarlas">
        <p>
          Puedes borrarlas o bloquearlas desde la configuración de tu navegador. Si bloqueas las de
          sesión no podrás iniciar sesión.
        </p>
      </Seccion>
    </LegalLayout>
  );
}
