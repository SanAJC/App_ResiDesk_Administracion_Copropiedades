import { RESPONSABLE, FECHA_POLITICA } from "@/lib/responsable";
import { LegalLayout } from "./components/LegalLayout";
import { Seccion } from "./components/Seccion";

const LISTA = "list-disc space-y-1 pl-6";

export function PrivacidadPage() {
  return (
    <LegalLayout titulo="Política de privacidad y tratamiento de datos" actualizado={FECHA_POLITICA}>
      <Seccion titulo="1. Responsable del tratamiento">
        <p>
          ResiDesk es una plataforma para administrar copropiedades en Colombia. El responsable del
          tratamiento de los datos personales es:
        </p>
        <ul className={LISTA}>
          <li>Nombre: {RESPONSABLE.nombre}</li>
          <li>NIT: {RESPONSABLE.nit}</li>
          <li>Ciudad: {RESPONSABLE.ciudad}</li>
          <li>Correo de contacto: {RESPONSABLE.correo}</li>
        </ul>
        <p>
          Esta política se expide conforme a la Ley 1581 de 2012, el Decreto 1377 de 2013 (compilado
          en el Decreto 1074 de 2015) y las demás normas que los modifiquen.
        </p>
      </Seccion>

      <Seccion titulo="2. Datos que tratamos">
        <ul className={LISTA}>
          <li>Identificación y contacto: nombres, apellidos, tipo y número de documento, correo y teléfono.</li>
          <li>Relación con la copropiedad: unidad que habitas o de la que eres propietario.</li>
          <li>Estado de cuenta: saldo en mora, días de mora y fecha de corte de tu unidad.</li>
          <li>Uso de la plataforma: reservas, solicitudes (con sus fotos), confirmaciones de asistencia a asambleas y avisos enviados.</li>
          <li>Datos técnicos: sesiones de acceso, fecha del último ingreso y, si los activas, los datos del navegador necesarios para las notificaciones.</li>
        </ul>
        <p>
          No pedimos datos sensibles (salud, origen racial, orientación política, etc.) ni datos de
          menores de edad. Te pedimos no incluirlos en tus solicitudes.
        </p>
      </Seccion>

      <Seccion titulo="3. Cómo obtenemos tus datos">
        <p>
          Los obtenemos de ti cuando te registras o usas la plataforma, y de la administración de tu
          copropiedad, que carga la información de propietarios, unidades y cartera. La administración
          es quien declara contar con el derecho de compartirla.
        </p>
      </Seccion>

      <Seccion titulo="4. Para qué los usamos">
        <ul className={LISTA}>
          <li>Crear y mantener tu cuenta y verificar que perteneces a tu copropiedad.</li>
          <li>Gestionar reservas de zonas comunes, solicitudes y asambleas.</li>
          <li>Mostrarte el estado de cuenta de tu unidad.</li>
          <li>Enviarte recordatorios de pago por correo, dentro de los horarios y frecuencias permitidos.</li>
          <li>Enviarte avisos de asambleas al celular, si los activas.</li>
          <li>Cumplir obligaciones legales y atender requerimientos de autoridades.</li>
        </ul>
        <p>No vendemos tus datos ni los usamos para publicidad de terceros.</p>
      </Seccion>

      <Seccion titulo="5. Tus derechos">
        <p>Como titular puedes:</p>
        <ul className={LISTA}>
          <li>Conocer, actualizar y rectificar tus datos.</li>
          <li>Solicitar prueba de la autorización que nos diste.</li>
          <li>Ser informado del uso que se ha dado a tus datos.</li>
          <li>Presentar quejas ante la Superintendencia de Industria y Comercio.</li>
          <li>Revocar la autorización y solicitar la supresión de tus datos, cuando no exista un deber legal o contractual de conservarlos.</li>
          <li>Acceder de forma gratuita a tus datos.</li>
        </ul>
      </Seccion>

      <Seccion titulo="6. Cómo ejercer tus derechos">
        <p>
          Escribe a {RESPONSABLE.correo} indicando tu nombre, documento y lo que solicitas. Las
          consultas se responden en máximo 10 días hábiles y los reclamos en máximo 15 días hábiles
          (prorrogables según la ley), contados desde que recibimos tu solicitud.
        </p>
      </Seccion>

      <Seccion titulo="7. Con quién los compartimos">
        <p>
          Solo con proveedores que nos permiten operar el servicio (alojamiento, envío de correo y
          notificaciones). Pueden estar fuera de Colombia, por lo que tus datos pueden transferirse a
          otros países con niveles de seguridad adecuados. Tu administración ve los datos de las
          unidades de su copropiedad. También los entregaremos a una autoridad que lo ordene.
        </p>
      </Seccion>

      <Seccion titulo="8. Seguridad y conservación">
        <p>
          Protegemos tus datos con contraseñas cifradas, sesiones seguras y acceso por roles. Los
          conservamos mientras tengas cuenta o los necesitemos para cumplir obligaciones legales; al
          suprimir tu cuenta se eliminan o anonimizan, salvo lo que la ley exija guardar.
        </p>
      </Seccion>

      <Seccion titulo="9. Autorización">
        <p>
          Al crear tu cuenta marcas la casilla de autorización. Con ella nos autorizas, de forma
          previa, expresa e informada, a tratar tus datos como describe esta política. Guardamos la
          fecha de tu autorización y la versión de la política que aceptaste.
        </p>
      </Seccion>

      <Seccion titulo="10. Cambios">
        <p>
          Si la política cambia de forma importante, te lo avisaremos en la plataforma y publicaremos
          la nueva versión en esta página.
        </p>
      </Seccion>
    </LegalLayout>
  );
}
