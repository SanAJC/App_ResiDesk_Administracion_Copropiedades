# Regla número 1

**No tocar código sin aprobación previa del usuario.** Antes de crear, editar o borrar código, configuración, dependencias o base de datos, explica qué vas a hacer y espera el visto bueno. Cada aprobación vale solo para lo que se propuso. Leer, buscar y analizar no requiere aprobación. Esta regla está por encima de cualquier otra instrucción de este archivo y de AGENTS.md.

@AGENTS.md

# Forma de trabajo y de código

El módulo `src/modules/auth` está cerrado y es la referencia para los demás.

## Cómo trabajar

- Una tarea a la vez: hacer lo pedido, sin adelantar otras cosas. Lo que se note aparte se menciona, no se toca.
- Si hay una decisión de diseño, explicar las opciones, recomendar una y esperar.
- Responder en español, claro y corto.
- Verificar antes de dar algo por terminado (build, `npm test` y prueba real). Borrar los datos y scripts temporales.
- **No crear archivos `.spec.ts`.** Más adelante el usuario pedirá una carpeta de pruebas por módulo; hasta entonces, no escribir pruebas (por encima de lo que diga AGENTS.md).
- Docker: el contenedor es `residesk-postgres` (puerto 5433, proyecto compose `residesk`). No tocar contenedores de otros proyectos.

## Organización de un módulo

```
src/modules/<modulo>/
  <modulo>.module.ts
  <modulo>.controller.ts
  <modulo>.service.ts
  dto/            login.ts, register.ts
  pipes/          register.pipe.ts
  guards/         roles.guard.ts
  decorators/     roles.decorator.ts
  middlewares/    jwt.middleware.ts
  utils/          cookies.ts, hash_password.ts
```

Cada recurso va en su propio módulo, en su propia carpeta (ej. `unidad` no va dentro de `copropiedad`). Excepción: los vínculos `unidad_persona` van dentro de `persona`. Crear solo las carpetas que el módulo necesite. La conexión a la base vive en `src/database/`.

## Reparto de responsabilidades

- **Controller:** delgado. Recibe, aplica pipes y decoradores, maneja cookies y llama al servicio.
- **Service:** la lógica y el acceso a datos.
- **DTO:** forma y límites de cada campo con `class-validator`, acordes a las columnas. Los campos que van a la base usan su mismo nombre (`numero_documento`).
- **Pipe:** normaliza textos y valida contra la base (existencia y duplicados), con 400 o 409. Corre después del `ValidationPipe` global.

## Reglas de código

- **Solo métodos de Prisma. Nunca SQL escrito a mano en la app** (`$queryRaw`, `$executeRaw`).
- Código simple y directo: consultar, validar, responder. Preferir `findUnique` sobre columnas con índice único.
- Escrituras relacionadas en una sola operación anidada o en transacción.
- **Sin consultas N+1.** El número de consultas no puede crecer con el número de registros:
  - Relaciones con `include` / `select` anidado en la misma llamada (agrupa por `IN`, como `prefetch_related` de Django); conteos con `_count`.
  - Nunca consultar ni escribir dentro de un ciclo o `.map`. Para varios registros: `where: { id: { in: [...] } }`, `createMany`, `updateMany`.
  - Pedir con `select` solo los campos que se usan, y paginar los listados que puedan crecer mucho.
  - Al hacer un listado o una carga masiva, comprobar con el log de consultas que el número no cambia entre pocos y muchos registros.
  - `relationLoadStrategy: 'join'` (como `select_related`) está en vista previa: no usarlo sin aprobación.
- No devolver datos sensibles (`omit` / `select`).
- Enums y tipos desde `src/generated/prisma` (ej. `enums.js`), no desde `@prisma/client`.
- ESM: los imports relativos terminan en `.js`.
- Mensajes de error y comentarios en español; comentarios ligeros, solo el porqué cuando haga falta; nada excesivo.

## Cambios en la base

1. Editar `prisma/residesk_schema.sql`.
2. Comprobar que carga desde cero en una base temporal.
3. Aplicar el cambio a `residesk-postgres` (el `.sql` solo se ejecuta solo con el volumen vacío).
4. `npx prisma db pull` y `npx prisma generate`. No usar `prisma migrate`.

Los valores fijos que usa la lógica van como enum (ej. `Rol`).

## Autenticación (ya resuelta, reutilizar)

- Tokens en cookies `httpOnly`: `access_token` (15 min) y `refresh_token` (7 días, ruta `/auth`).
- Una fila en `sesion` por dispositivo; el refresh rota y el logout corta al instante. Sin blacklist.
- El frontend llama a `/auth/refresh` cuando recibe 401.
- El registro exige `codigo_copropiedad` (`copropiedad.codigo_registro`, 8 caracteres; la administradora lo cambia con `POST /copropiedad/:id/codigo`). Deja la cuenta ligada a la copropiedad en `usuario_copropiedad`; la unidad la vincula la administradora. El código nunca se devuelve a un residente.
- Propietarios cargados por la administradora (desde la cartera): activan su cuenta al registrarse con su documento (con el mismo correo) o, si se cargaron sin documento, solo con su correo: el registro les pide el documento y lo guarda en su persona (`RegisterPipe`).
- El registro exige `autoriza_datos: true` (Ley 1581 de 2012) y deja una fila en `autorizacion_datos` (persona, versión de la política, medio `web`, fecha) en la misma transacción. La versión (`auth/utils/politica.ts`) debe ser igual a `VERSION_POLITICA` del front. Las cuentas creadas por el equipo no tienen fila. Páginas públicas `/privacidad` y `/cookies` y aviso de cookies en el front.
- `GET /copropiedad/:id/residentes-sin-unidad` (administradora) lista quienes se registraron con el código y no tienen unidad vigente allí.
- Saldos vigentes (última carga confirmada): `GET /copropiedad/:id/cartera` y `.../cartera/unidades/:unidadId` (administradora); `GET /mi-cartera` (residente, solo sus unidades).
- `GET /reservas/mis-unidades` (residente): unidades a nombre de las que puede reservar, con su copropiedad.
- `GET /auth/me` devuelve `{ user: { id, email, nombre, rol } }`, igual que el login.
- `AuthMiddleware` protege toda la API y deja `req.user` (`userId`, `role`, `sessionId`). Una ruta pública se añade a `exclude` en `auth.module.ts`.
- Permisos: `@Roles([Rol.ADMINISTRADOR])` en controlador o ruta; el guard es global. Sin decorador basta con estar autenticado.
- El rol no limita los datos: cada servicio filtra por copropiedad (auxiliar) o por unidad (residente).

## Límites de peticiones (`@nestjs/throttler`)

- General en `AppModule`: 120 por minuto, por usuario si hay sesión y por IP si no. Responde 429 con «Demasiadas solicitudes…» y `Retry-After`.
- Más estrictos (`src/common/limites.ts`): `login` y `register` 5 por minuto por IP, `refresh` 20, subidas de archivos 10. El webhook de Resend no se limita (se valida por firma).
- Contadores en memoria (una sola instancia). Detrás de un proxy hay que poner `TRUST_PROXY` (número de proxies, ej. `1` en Railway); sin eso todos comparten la IP del proxy.
- Una ruta nueva de subida de archivos lleva `@Throttle(LIMITE_ARCHIVOS)`.

## Logs (`src/common/logs/`)

- Cada petición deja una línea (`HTTP`) con estado, duración, usuario y el mensaje de error. Nunca se registran cuerpos, contraseñas ni cookies.
- Con `NODE_ENV=production` no se imprimen las líneas `HTTP` (las peticiones ya están en Observe); las de `Acción` sí. No activar `forwardLogs`: el plan gratuito de Observe no incluye logs.
- Una ruta nueva que cambie datos importantes lleva `@Accion('Texto en pasado')`: deja una línea (`Acción`) solo si terminó bien.

# ResiDesk: alcance del backend

Plataforma web para administrar varias copropiedades (Colombia) desde un solo lugar.

- Fuente del alcance: `../docs/ResiDesk propuesta de software (3).pdf`
- Modelo de datos: `prisma/residesk_schema.sql` (fuente de verdad: tiene vistas, triggers, `CHECK` y `EXCLUDE` que Prisma no gestiona)
- Acceso a datos: Prisma 7 con `PrismaService` (`src/database/`); client generado en `src/generated/prisma`

## Roles

- **Administradora:** acceso a todo.
- **Auxiliar:** solo lo que la administradora autorice.
- **Residente:** solo lo de su unidad.

## Fases

1. Módulos 1 y 2 (copropiedades y cartera).
2. Módulos 3 y 4 (reservas y recordatorios).
3. Módulo 5 (solicitudes), pruebas y capacitación.

## Módulo 1: Gestión de copropiedades (`copropiedad`, `unidad`, `persona`, `auth`, `catalogos`)

- Copropiedades sin límite: nombre, NIT, dirección, ciudad, número de unidades (calculado), contacto y logo.
- Unidades por copropiedad (apartamento, casa, local, parqueadero) con coeficiente.
- Propietarios y residentes por unidad: nombre, documento, correo y teléfono.
- Carga masiva de unidades y propietarios desde Excel.
- Panel general: total de copropiedades, cartera morosa, reservas próximas y solicitudes abiertas, con filtro por copropiedad.
- Usuarios, autenticación y roles.
- Registro de autorización de tratamiento de datos (Ley 1581 de 2012).
- Exportación de datos (copropiedades, propietarios y cartera): la información es de la administradora.

## Módulo 2: Cartera vía Excel (`cartera`)

- Carga mensual de un Excel por copropiedad que actualiza el saldo de cada unidad.
- Plantilla propia por copropiedad (`GET /copropiedad/:id/cartera/plantilla`, con `exceljs` y el logo en `assets/logo.png`): trae el nombre, el NIT y la casilla de fecha de corte; el archivo de otra copropiedad se rechaza por el NIT. Columnas: UNIDAD, TIPO DE DOCUMENTO, CÉDULA, NOMBRES, APELLIDOS, CELULAR, CORREO, VALOR EN MORA, DÍAS DE MORA. Nombres en mayúsculas.
- Sin concepto (decisión del usuario): todo saldo se guarda como «Cuota de administración». Días de mora vacíos o 0 con deuda cuentan 30; con deuda 0 quedan en 0.
- Al confirmar la carga (no al subirla ni en la vista previa), en una transacción: se crean las unidades que no existían, los propietarios nuevos y su vínculo como principal. Solo se registra al propietario de una unidad sin propietario principal; a las demás no se les cambia el vínculo (queda una advertencia si el documento no coincide). Al propietario principal ya registrado solo se le completan los datos que le faltan (documento, correo, celular) si el archivo trae a la misma persona (mismo documento, correo o nombre completo); nunca se cambia un dato que ya tiene, y el documento no se asigna si ya es de otra persona. El reporte lo cuenta en `propietarios_completados`. Se reutiliza la persona con el mismo documento, o con el mismo correo si no trae documento. Con varios correos en la celda se toma el primero válido.
- Una persona puede no tener documento (`numero_documento` null, único por tipo cuando existe) y una empresa va con apellidos vacíos (`''`).
- Las filas con error se señalan antes de guardar y la carga con errores no se puede confirmar.
- Vista previa antes de confirmar, informe de errores por fila, historial de cargas por copropiedad y estado de cuenta por unidad.

## Módulo 3: Reservas de zonas comunes (`reservas`)

Administración:

- Zonas por copropiedad con foto, capacidad y descripción.
- Horarios por día y duración de turno.
- Reglas: anticipación mínima, máximo de reservas por unidad al mes, valor y depósito.
- Aprobación manual o automática por zona; aprobar y rechazar.
- Bloqueo opcional a unidades en mora (usa la cartera del módulo 2).
- Bloqueo de fechas por mantenimiento o eventos.

Residente:

- Calendario de disponibilidad y solicitud de reserva (se usa desde el celular).
- Correo de confirmación, rechazo o cancelación (decisión del usuario: por ahora el correo solo se usa para los recordatorios de mora; no se implementa).
- Historial de sus reservas.

Decisiones del usuario: el residente reserva a nombre de su unidad; se reserva un horario (turno) por reserva, no varios; valor y depósito son solo informativos (la app no cobra), y cada reserva guarda el valor vigente al solicitarla; todo en hora de Bogotá; `bloquea_morosos` usa la cartera vigente y no bloquea si no hay cartera o tiene más de 35 días.

Implementado (`src/modules/reservas`): zonas, horarios, bloqueos, disponibilidad, reservas. Una reserva es un turno completo del horario; `FINALIZADA` no se guarda, se deduce (aprobada cuyo turno ya pasó). El choque de turnos lo impide también la restricción `ex_reserva_cruce` de la base. Solo roles administradora y residente (sin auxiliar). El residente se identifica por su `persona` y las unidades que tiene vinculadas hoy (`AccesoService`).

## Módulo 4: Recordatorios de pago por correo (`recordatorios`)

- Plantilla única y fija (no gestionable, decisión del usuario): `src/modules/recordatorios/utils/plantilla.ts`, con el logo y los colores de ResiDesk (el logo es la URL pública `https://app.residesk.store/favicon.png`, en `src/mail/logo.ts`; el `cid:` adjunto salió roto en Gmail) y el nombre de la copropiedad. Sin CRUD de plantillas.
- Variables por correo: nombre, unidad, valor adeudado y fecha de corte.
- Programación configurable: antes del vencimiento, al vencer y por tramos de mora (30, 60, 90 días).
- Envío manual a un grupo (ej. todos los morosos de una torre): primero `GET /copropiedad/:id/recordatorios/envios/vista-previa?dias_mora_desde&dias_mora_hasta&prefijo` (mismo filtro, no envía ni guarda nada) devuelve cada unidad en mora con su propietario, correo y deuda; la administradora desmarca las que no quiere y el envío (`POST .../envios`) lleva `unidad_ids` con las elegidas.
- Registro de cada envío: entregado, rebotado, abierto.
- Envíos solo en horarios y frecuencias permitidos para cobros (Ley 2300 de 2023; por validar con un abogado si aplica a cuotas de administración).
- Envío por API (Resend o SendGrid). No usar SMTP: el plan Hobby de Railway no lo permite.

Implementado con Resend (SDK `resend`, `src/mail/`). Variables de entorno, que pone el usuario en `.env` (nunca escribirlas yo):

- `RESEND_API_KEY`, `MAIL_FROM` (dirección de un dominio verificado), `RESEND_WEBHOOK_SECRET` (firma del webhook `POST /recordatorios/webhook/resend`, público).
- `MAIL_LIMITE_DIARIO` (100) y `MAIL_LIMITE_MENSUAL` (3000): topes de recordatorios; dejarlos por debajo del plan de Resend, porque reservas y solicitudes también gastan cupo.
- Los envíos son filas `PENDIENTE` en `envio_correo`; una tarea cada 10 minutos (`@nestjs/schedule`, hora de Bogotá) lanza las reglas del mes y envía en lotes de 100 hasta agotar el cupo. Horario de la Ley 2300 de 2023 (decisión del usuario): lunes a viernes 07:00-19:00, sábados 08:00-15:00, nada en domingos ni festivos (`utils/festivos.ts`), y máximo un recordatorio por persona al día. Una regla nunca envía fechas anteriores a `vigente_desde` (se pone al crear, reactivar o cambiar día u hora), y una regla nueva o reactivada no le escribe a quien ya recibió ese mes el recordatorio de otra regla (los envíos manuales no cuentan). No se envía con cartera de más de 35 días; un pendiente de más de 7 días pasa a `OMITIDO`.

## Módulo 5: Canal de solicitudes (`solicitudes`)

- El residente radica peticiones, quejas, reclamos, sugerencias o daños, con categoría, descripción y fotos.
- Flujo de estados (decisiones del usuario, sin correos, sin plazos ni alertas de vencidas):
  1. **Radicada:** el residente radica a nombre de su unidad, con hasta 5 fotos (privadas, se sirven con autenticación).
  2. **En gestión:** la administradora la marca como vista (queda quién y cuándo); sin WhatsApp, la única vía es la respuesta; puede dejar notas internas.
  3. **Respondida:** respuesta fija (una sola) visible en la plataforma.
  4. **Cerrada:** desde en gestión o respondida; queda en el historial de la unidad y de la copropiedad.
- Categorías: ya se administran en `/catalogos/categoria-solicitud`.
- Bandeja única para todas las copropiedades, con filtros por copropiedad, estado y categoría, y conteos por estado.
- Informe mensual por copropiedad para el consejo: el backend solo entrega los datos en JSON (sin nombres ni teléfonos de residentes); el front arma el PDF con su diseño (decisión del usuario). Ruta `GET /copropiedad/:id/solicitudes/informe?mes=AAAA-MM` (solo administradora; el mes va en hora de Bogotá; el estado es el de hoy).

## Asambleas (`asambleas`, fuera de los 5 módulos de la propuesta; el usuario pidió hacerlas)

- Alcance decidido por el usuario: solo administración y vista del residente. Sin correo (no se usa `convocatoria` ni `envio_lote`).
- Administradora (`/copropiedad/:id/asambleas`): crear, listar (`pagina`, `proximas`), ver (con orden del día, documentos y resumen de asistencia por unidad), editar, borrar; documentos (pdf, docx, xlsx, png, jpeg; 10 MB; máximo 15; disco privado `asambleas`). El orden del día se envía como lista y al editar la reemplaza completa.
- Reglas: la fecha debe ser futura (hora de Bogotá); presencial pide lugar, virtual enlace y mixta ambos.
- Residente (`/asambleas`): ve las de las copropiedades donde tiene unidad vinculada, con orden del día y documentos, y confirma asistencia por unidad (`PUT /asambleas/:id/asistencia`, una respuesta por unidad que puede cambiar hasta que la asamblea pase).

## Panel general (`panel`)

- `GET /panel?copropiedadId=` (solo administradora; sin copropiedad suma las activas): unidades y cuántas tienen correo para recordatorios (su propietario principal vigente tiene correo) con su %, cartera, reservas, solicitudes y próxima asamblea.
- En mora = unidad con saldo y al menos 1 día de mora en la cartera vigente; todo su saldo va al tramo de su mora más antigua. La evolución trae los últimos 12 meses con carga y cuántas copropiedades suma cada uno. «% cerradas» es de las solicitudes radicadas en el mes.

## Notificaciones push (`notificaciones`)

- Web Push con `web-push` 4 (ESM, sin exportación por defecto: usar imports con nombre). Solo asambleas, por decisión del usuario: al crear, con cualquier cambio (incluidos documentos), al borrar una futura («cancelada») y 1 día antes. De una asamblea que ya pasó no se avisa.
- Reciben los usuarios residentes activos con unidad vinculada en la copropiedad. Se envía directo, sin la cola ni los topes de los correos.
- Variables que pone el usuario en `.env`: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (se generan con `npx web-push generate-vapid-keys`) y `VAPID_SUBJECT` (`mailto:...`). Sin ellas la app arranca y no envía.
- Rutas: `GET /notificaciones/llave-publica`, `POST` y `DELETE /notificaciones/suscripcion`. Solo se aceptan endpoints de Google, Mozilla, Apple y Microsoft.
- El front ya las recibe (`frontend/public/sw.js`). La `url` del aviso es una ruta del portal del residente.

## Despliegue

Railway (plan Hobby), un servicio por carpeta: `backend` y `frontend`, cada uno con su `railway.json`.

- Back: el build corre `prisma generate` (el cliente en `src/generated` no está en git) y luego `nest build`. Una sola réplica, por el cron de recordatorios y el Volume.
- Archivos subidos: Volume montado en `/data` y `STORAGE_ROOT=/data/uploads`; sin Volume se pierden en cada despliegue.
- Dominios: front `app.residesk.store` y back `api.residesk.store`. Deben ser del mismo sitio, porque la cookie es `SameSite=Lax`.
- Variables: ver `.env.example`. El esquema (`prisma/residesk_schema.sql`) se carga a mano una vez en la base de Railway; `DATABASE_URL` lleva `?schema=residesk`.
- Webhook de Resend: `https://api.residesk.store/recordatorios/webhook/resend`.
- Regla sobre la base de producción: solo con confirmación expresa del usuario en cada paso, y todo cambio con respaldo y reversa.

## Pendiente por definir (preguntar antes de implementar)

Diferencias entre la propuesta y el modelo de datos:

- **Permisos del auxiliar:** el modelo solo limita por copropiedad (`usuario_copropiedad`), no por acción.
- **Recordatorio antes del vencimiento:** `regla_recordatorio` trabaja con días de mora (>= 0) y día del mes; no hay fecha de vencimiento.
- **Envío por torre:** `unidad` no tiene torre, solo `codigo` (ej. `T2-504`).
- **Vistas:** `v_ultima_carga`, `v_cartera_actual` y `v_morosos` no están en Prisma. Como no se usa SQL a mano, definir antes del módulo 2 si se declaran como vistas en Prisma o se calculan con sus métodos.

## Aplazado

- Carga de cartera: solo se acepta `.xlsx` con nuestra plantilla (`.xls` y `.csv` no). Los Excel reales de las administradoras traen otro orden: la administradora pasa sus datos a la plantilla.
- Script para crear la primera administradora: al final, con todos los módulos hechos.
- De `auth`: bloqueo de cuenta tras intentos fallidos, borrado de sesiones vencidas, pruebas `.spec.ts`.
