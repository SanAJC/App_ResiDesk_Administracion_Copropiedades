# Regla número 1

**No tocar código sin aprobación previa del usuario.** Antes de crear, editar o borrar código, configuración o dependencias, explica qué vas a hacer y espera el visto bueno. Cada aprobación vale solo para lo que se propuso. Leer, buscar y analizar no requiere aprobación. Esta regla está por encima de cualquier otra instrucción de este archivo y de AGENTS.md.

@AGENTS.md

Si AGENTS.md y este archivo se contradicen, manda este archivo. En particular, ya no se usan datos de demostración: todo sale de la API real.

# Forma de trabajo

- Una tarea a la vez: hacer lo pedido, sin adelantar otras cosas. Lo que se note aparte se menciona, no se toca.
- Si hay una decisión de diseño, explicar las opciones, recomendar una y esperar.
- Responder en español, claro y corto.
- Verificar antes de dar algo por terminado: `npm run build`, `npm run lint` y prueba real en el navegador contra el backend, en escritorio y móvil. Borrar datos y archivos temporales.
- No escribir pruebas nuevas hasta que el usuario las pida. No borrar las que ya existen.
- El backend (`../backend`) no se cambia desde una tarea de front sin proponerlo y aprobarlo aparte; allí rige su propio `CLAUDE.md`.

# Stack

React 19, Vite, TypeScript, React Router, Tailwind 4, shadcn, Recharts, react-hook-form y zod. No agregar librerías sin aprobación; en particular, ni gestores de estado (Redux, Zustand) ni clientes HTTP (axios).

# Organización de carpetas

```
src/
  pages/            una subcarpeta por vista, como los módulos del backend
    panel/          PanelPage.tsx
    cartera/        CarteraPage.tsx
      components/   solo lo que usa esta vista
      hooks/        solo lo que usa esta vista
    residente/      vistas del residente, una subcarpeta por cada una
  context/          contexto global con la API nativa de React
  router/           rutas, carga diferida y protección por rol
  api/              único lugar que habla con el backend
  types/            tipos de los datos del backend, un archivo por recurso
  components/       compartido entre varias vistas
    ui/             shadcn
  hooks/            hooks compartidos
  lib/              funciones puras (formatos, validaciones)
```

- Vistas: `copropiedades`, `cartera`, `reservas`, `recordatorios`, `solicitudes`, `asambleas`, `panel`, `acceso`, `residente`, `landing`, `legal` (políticas de privacidad y cookies, públicas).
- Rutas: `/` es la landing para residentes (pública), `/panel` el panel de administración, `/residente/*` el portal del residente. El panel no enlaza al portal del residente.
- Crear solo las carpetas que la vista necesite. Lo que usa una sola vista vive dentro de ella; pasa a `components/` cuando lo usa otra.
- Una vista no importa archivos internos de otra.
- Un componente por archivo, en `PascalCase.tsx`; hooks `useAlgo.ts`; lo demás en `kebab-case.ts`. Imports con `@/`.

# Reglas de código

- Código simple y legible: una sentencia por línea, sin líneas comprimidas. Archivos cortos; si una página crece, se separa en componentes.
- TypeScript estricto, sin `any`. Los tipos de lo que se envía y recibe del backend viven en `src/types/`.
- Evitar genéricos y abstracciones que cuesten leer.
- Comentarios ligeros, en español, solo el porqué.
- Textos de la interfaz en español.

## API (`src/api/`)

- Un archivo por recurso (`copropiedades.ts`, `solicitudes.ts`…) sobre un único cliente con `fetch` nativo (`cliente.ts`). Las páginas y componentes nunca llaman a `fetch`.
- La sesión va en cookies `httpOnly`: usar `credentials: 'include'`. Nunca guardar tokens en `localStorage` ni en el estado.
- Ante un 401, llamar una sola vez a `/auth/refresh` (compartiendo la petición si hay varias a la vez) y reintentar; si falla, ir a `/acceso`.
- La URL del backend sale de `VITE_API_URL`. Las variables `VITE_*` son públicas: nunca secretos. El `.env` lo edita el usuario.
- Mostrar el mensaje de error que envía el backend.

## Contexto (`src/context/`)

- Solo estado realmente global: sesión del usuario y copropiedad seleccionada. Los datos de cada vista se piden en la vista.
- Un contexto por tema, cada uno con su provider y su hook (`useSesion`), para que un cambio no redibuje toda la app.

## Rutas (`src/router/`)

- Todas las rutas se declaran aquí.
- Cada página se carga con `React.lazy` y `Suspense`.
- Rutas protegidas por rol (`ADMINISTRADOR`, `RESIDENTE`). El residente nunca ve la navegación de administración. No hay rol auxiliar.
- La protección del front es solo de interfaz: los permisos reales los da el backend.

## Rendimiento

- Una llamada por necesidad: no pedir datos dentro de un `.map` ni un detalle por cada fila.
- Peticiones independientes en paralelo; cancelar con `AbortController` las que ya no sirven.
- Paginar como lo hace el backend y aplicar los filtros en el servidor.
- No usar `useEffect` para calcular datos derivados. `useMemo` y `useCallback` solo cuando haya un motivo.
- Imágenes en `webp`, con tamaño definido y carga diferida.
- Revisar en el resultado de `npm run build` que el paquete inicial no crezca sin razón.

## Interfaz

- Cada vista con datos muestra sus estados: cargando, vacío, error y éxito.
- El residente usa el celular: diseñar primero para móvil.
- Accesible: etiquetas en los campos, navegación con teclado y contraste suficiente.
- Colores con las variables de `styles.css`, sin valores sueltos. Reutilizar shadcn antes de crear componentes.
- Fechas y horas en hora de Bogotá; dinero en COP (`es-CO`).
- Formularios con react-hook-form y zod, con los mismos límites que el DTO del backend.

# Decisiones del producto

- App instalable: `public/manifest.webmanifest` (empieza en `/acceso`) e íconos en `public/icons/` (provisionales hasta tener el logo en alta resolución). El service worker (`public/sw.js`, a mano, sin `vite-plugin-pwa`) solo muestra avisos: sin caché ni uso sin internet.
- Datos personales (Ley 1581 de 2012): el registro exige la casilla de autorización (`autoriza_datos`); el responsable y la versión de la política viven en `lib/responsable.ts` (la versión debe coincidir con la del backend). Solo hay cookies necesarias; el `AvisoCookies` es informativo y guarda su «Aceptar» en `localStorage` (no es un token).
- Recordatorios: plantilla única y fija, sin CRUD de plantillas.
- Solicitudes: sin WhatsApp, sin plazos; la administradora marca como vista, responde una vez y cierra. El informe mensual llega en JSON y el front arma el PDF con la impresión del navegador (sin librería).
- Asambleas: incluyen vista del residente y confirmación de asistencia por unidad. La anticipación de 15 días de una ordinaria es solo advertencia.
- Notificaciones push (solo asambleas): el residente las activa en `/residente/asambleas` (`lib/push.ts`); al cerrar sesión se borra la suscripción. En celular exigen HTTPS y en iPhone la app instalada.
- Panel general, filtrable por copropiedad:
  - Copropiedades activas y unidades; unidades con correo para recordatorios (su propietario principal tiene correo) y su %.
  - Saldo en mora; % de unidades en mora y fecha de corte, con alerta si pasa de 35 días.
  - Reservas aprobadas en los próximos 7 días y pendientes de aprobar.
  - Solicitudes abiertas, sin ver y % cerradas del mes.
  - Gráficos: evolución de cartera (solo meses con carga) y cartera por tramos de mora (1–30, 31–60, 61–90, más de 90).
  - Tabla de próximas reservas y tarjeta de la próxima asamblea con confirmaciones.
  - **Sin gráfico de recaudo:** el sistema no registra pagos.
  - Sale de `GET /panel?copropiedadId=`.

- Copropiedades, unidades, personas, vínculos, cartera (también «Mi estado de cuenta») y reservas, solicitudes, asambleas (administración y residente), recordatorios y panel general ya usan la API (`CopropiedadesContext`, solo en rutas de administración). `DemoProvider` ya no tiene datos de ejemplo: solo guarda la copropiedad elegida en el filtro.

# Despliegue

Railway, servicio `frontend` (carpeta raíz `frontend`, ver `railway.json`). Sitio estático: variables del servicio `RAILPACK_SPA_OUTPUT_DIR=dist` (sirve `dist` con vuelta a `index.html` para las rutas de React) y `VITE_API_URL=https://api.residesk.store` (se lee al compilar; si cambia hay que volver a desplegar). Dominio `app.residesk.store`.

# Pendiente por definir

- Si se sigue editando en Lovable (afecta cómo se trabaja con git).
