# CLAUDE.md

Guía de contexto para trabajar en este proyecto. Léela antes de proponer o escribir código.

> **Estado:** el producto ya está construido y funcionando de punta a punta (landing +
> contenido de los 30 días + cuentas + leads + progreso, todo sobre Supabase). Esta guía
> describe lo que **hay**, no lo que se planea construir.

## Qué es este proyecto

**Nesting** — app web para **papás y mamás primerizos** que les ayuda a entender y
prepararse para los retos que enfrentarán, **día a día, durante el primer mes de vida**
de su bebé.

La idea central: reducir la ansiedad de los padres primerizos anticipándoles qué esperar
cada día (sueño, alimentación, llanto, cuidados, emociones) y dándoles un espacio para
seguir su avance a lo largo del mes.

Contexto: nació como proyecto del **Lab 10 — reto de 5 días**, pero la intención es
lanzarlo de verdad. Alcance acotado; prioriza entregar algo funcional y pulido antes que
sobre-construir.

## Objetivo del negocio

- **Objetivo principal:** captar *leads*. Que el usuario **se registre y deje sus datos**
  (nombres de los padres, correo, nombre y fecha de nacimiento del bebé).
- El contenido de retos día a día es el gancho de valor que motiva ese registro.
- Los leads se revisan **desde el panel de Supabase** (no hay panel propio de admin).

## Público y tono

- **Audiencia:** padres/madres primerizos, probablemente cansados, con poco tiempo y algo
  de ansiedad. Hispanohablantes → **todo el contenido va en español**.
- **Tono de la comunicación:** cercano, empático, tranquilizador. Nada técnico ni clínico
  de más; lenguaje sencillo y humano.

## Marca

- **Nombre: `Nesting`** (elegido, provisional). Ver [name-creation.md](name-creation.md)
  para el camino recorrido y el chequeo de disponibilidad que sigue pendiente (dominio,
  trademark, app stores, redes).
- **Nombre en inglés, producto 100% en español.** La UI y todo el contenido van en español.
- **Ojo con la deuda de naming en el código:** la UI ya dice "Nesting", pero el código
  interno todavía dice "Nido" (`window.NIDO_SB`, `window.NIDO_AUTH`, `window.NIDO_CONTENT`,
  claves de `localStorage` `nido:lead` / `nido:progreso`, comentarios de cabecera). Es
  cosmético y funciona; si tocas esos símbolos, no los renombres a medias.

## Estilo visual

- **Dirección:** cálido y orgánico — **paleta "Tierra"** (crema, terracota, mostaza,
  salvia, arcilla). Acogedor y emocional, sin caer en pastel de guardería.
- **Tipografías (embebidas localmente en `assets/fonts/`, sin CDN):** Baloo 2 para títulos,
  Nunito Sans para texto. Pesos 400 y 700.
- **Iconos:** [Lucide](https://lucide.dev) por CDN (`<i data-lucide="...">` + `lucide.createIcons()`).
  Trazo suave, nada de fotografía fría.
- Mucho aire, esquinas redondeadas generosas, sombra cálida marrón.
- Accesible: buen contraste de texto, tamaños cómodos para leer con un bebé en brazos.
- **Todo el color, forma y espaciado sale de las variables CSS de `:root`** en
  `css/styles.css` (`--crema`, `--terracota`, `--tinta`, `--radio-*`, `--cat-*`, …).
  No metas colores literales: usa o añade una variable.

## Stack técnico

- **HTML + CSS + JavaScript puro (vanilla).** Sin frameworks ni build tools. Scripts
  clásicos (no módulos ES), cada archivo en un IIFE que expone lo suyo en `window`.
- **Backend: Supabase** (base de datos + Auth), consumido desde el navegador con el
  build UMD de `supabase-js@2` por CDN.
- Sin `npm`, sin bundler, sin paso de build: se sirve como estáticos.
- **Debe abrirse por http(s), no por `file://`** (Auth y las llamadas de red lo requieren).
  Para probar: cualquier servidor estático (p. ej. `python -m http.server`).

## Estructura del proyecto

**Son DOS páginas**, con propósitos distintos: la landing convence, el recorrido entrega.

```
/
├── index.html               # LANDING pública: hero, categorías, vistazo (muestra de 3
│                            # días), registro, modal de auth (solo login), toast
├── recorrido.html           # ÁREA PRIVADA: saludo + día del bebé, progreso, los 30 días,
│                            # modal de día, modal de auth (solo perfil), toast
├── css/
│   └── styles.css           # Estilos mobile-first; design system en variables CSS
├── js/
│   ├── supabase-client.js   # Crea el cliente único → window.NIDO_SB (cargar primero)
│   ├── content.js           # Contenido de los 30 días + categorías → window.NIDO_CONTENT
│   ├── comun.js             # Compartido por las dos páginas → window.NIDO_UTIL:
│   │                        # estado local, día del bebé, toast, errores de campo,
│   │                        # limpieza al salir y las redirecciones entre páginas
│   ├── landing.js           # Solo index.html: categorías, vistazo, registro/lead
│   ├── recorrido.js         # Solo recorrido.html: días, modal, progreso, cabecera
│   └── auth.js              # Las dos: login, perfil, logout, sesión → window.NIDO_AUTH
├── assets/fonts/            # Baloo 2 y Nunito Sans (woff2, 400/700)
├── supabase/schema.sql      # Esquema versionado: tablas, RLS y merge_progreso()
├── docs/specs/              # Specs por feature (skill design-spec)
├── docs/plans/              # Planes de implementación (skill design-plan)
├── name-creation.md         # Decisión de marca y chequeo de disponibilidad pendiente
└── CLAUDE.md
```

**Orden de carga de los scripts (importa, y es distinto en cada página):**

- `index.html`: `supabase-js` (CDN) → `supabase-client.js` → `content.js` → `comun.js` →
  `landing.js` → `auth.js`
- `recorrido.html`: igual, pero con `recorrido.js` en lugar de `landing.js`

**Cuidado con ese orden:** `auth.js` se carga el **último**, así que `window.NIDO_AUTH` aún
no existe cuando `landing.js` / `recorrido.js` terminan de ejecutarse. No consultes la sesión
por tu cuenta al arrancar: **espera el evento `nido:auth`**. (Este fue un bug real: la landing
resolvía la sesión en un microtask que corría antes de que `auth.js` existiera.)

**Cómo se comunican entre sí:** están desacoplados. `auth.js` emite el evento `document`
`nido:auth` con `{ detail: { user, perfil } }` en cada cambio de sesión (lo emite **dos
veces** al entrar: primero con el usuario, luego con el perfil ya cargado). `landing.js` lo
usa para decidir si esta persona debería estar en su recorrido; `recorrido.js`, para su guard
de sesión y para fusionar el progreso. Para registrar, `landing.js` llama a
`window.NIDO_AUTH.crearCuenta()`. No hagas que uno llame funciones internas del otro: usa el
evento y esa API.

## Funcionalidad actual

**El contenido está detrás de la cuenta.** La landing enseña una muestra (3 días) y promete
los otros 27; los 30 días completos solo existen en `recorrido.html`, con sesión. Ese es el
motor del objetivo del negocio: el contenido es el premio por registrarse.

1. **Registro (lead + cuenta en un solo paso).** El formulario de la landing crea la cuenta
   en Supabase Auth **y** guarda el lead en la tabla `leads`. Al terminar, **redirige al
   recorrido**: no hay pantalla intermedia de "¡listo!". El lead se guarda antes de redirigir
   (si no, la navegación abortaría el insert). En `localStorage` se guarda un espejo del lead
   **sin la contraseña**.
2. **Login.** Modal en la landing. Entrar bien lleva al recorrido. El error es genérico a
   propósito ("Correo o contraseña incorrectos"), sin revelar cuál de los dos falló.
3. **Guard del área privada.** `recorrido.html` no pinta nada hasta saber si hay sesión
   (pantalla de pre-carga; el `<main>` arranca `hidden`). Sin sesión, redirige a
   `index.html?sesion=expirada`, y la landing abre el login con un mensaje cálido.
4. **La landing con sesión.** Si un usuario con sesión la abre, se le lleva a su recorrido…
   **salvo que haya llegado con el botón "atrás"** (`performance` → `back_forward`): ahí
   redirigir lo dejaría rebotando sin poder salir. En ese caso la landing se queda quieta,
   oculta el formulario y le ofrece "Ir a mi recorrido".
5. **Recorrido de los 30 días.** Redactados en `js/content.js`: título, resumen, retos
   etiquetados por categoría y consejo de cierre. Se abren en un modal. El día que toca según
   la fecha de nacimiento se marca "Hoy"; si el bebé aún no nace, el Día 1 lleva "Empieza
   aquí"; pasado el día 30 se felicita y no se marca ninguno.
6. **Seguimiento de progreso.** Marcar días como leídos actualiza tarjeta y barra al instante:
   se escribe primero en `localStorage` (optimista) y luego en Supabase. Al entrar, el
   progreso local se **fusiona** con el de la nube vía `merge_progreso()` (unión, no se pierde
   nada). Es la red de seguridad ante fallos de red.
7. **Cerrar sesión.** `signOut()` (con tope de 1,5 s: si la red no responde, se sale igual) +
   limpieza de **este navegador** (`nido:lead`, `nido:progreso` y el token) + vuelta a la
   landing con `location.replace` (así "atrás" no regresa al área privada). **En la nube no se
   borra nada:** al volver a entrar, el progreso y el perfil están intactos.
8. **Perfil.** Vive en el área privada: nombre, bebé y fecha editables; el correo es solo
   lectura. Cambiar la fecha recalcula el saludo y el día "Hoy".

### Campos del formulario de registro

Nombre y apellido del papá · Nombre y apellido de la mamá · Correo · **Contraseña** ·
Nombre del bebé · Fecha de nacimiento del bebé.

> Basta con **uno** de los dos nombres (papá o mamá). La contraseña se pide porque el
> formulario crea la cuenta, no solo el lead.

## Supabase

Proyecto: `wurgwjannkvmouciievp`. Las credenciales (URL + publishable key) están **en claro**
en `js/supabase-client.js`: es correcto y esperado, son claves públicas de navegador. **La
seguridad real la dan las políticas RLS**, no ocultar la key. Nunca metas una `service_role`
key en el cliente.

Esquema (ver [supabase/schema.sql](supabase/schema.sql), ya aplicado):

- **`leads`** — papa, mama, email, bebe, nacimiento, registrado_en. Cualquiera puede
  **insertar**; **nadie puede leer** desde el navegador (no hay policy de SELECT). Los leads
  se consultan desde el panel de Supabase.
- **`perfiles`** — id (→ `auth.users`), nombre, bebe, nacimiento. Cada usuario solo ve y
  edita **el suyo** (`auth.uid() = id`).
- **`progreso`** — user_id, `dias int[]`. Cada usuario solo ve y edita **el suyo**.
- **`merge_progreso(p_dias int[])`** — función que une, de forma atómica en el servidor, los
  días recibidos con los que el usuario ya tenga en la nube. Se llama al iniciar sesión para
  fusionar el progreso del invitado sin riesgo de sobrescribir.

**Auth:** confirmación de correo **desactivada** → al registrarse, el usuario entra de
inmediato. Recuperación/cambio de contraseña y cambio de correo **no están cableados** en la UI.

Si vas a tocar el esquema, actualiza también `supabase/schema.sql` para que quede versionado.

## Contenido: categorías de los retos

Cada día se compone de uno o varios retos, clasificados por categoría. Las 7 categorías
están definidas en `js/content.js` (con su icono de Lucide y su variable de color `--cat-*`):

- **Sueño** — descanso del bebé y de los padres, rutinas, siestas, noches.
- **Alimentación** — lactancia materna, fórmula, tomas, cólicos, reflujo.
- **Llanto y calma** — por qué llora, cómo calmarlo, técnicas de consuelo.
- **Cuidados del bebé** — cordón umbilical, baño, cambio de pañal, piel, uñas.
- **Salud y señales de alerta** — ictericia, fiebre, controles médicos, cuándo consultar.
- **Vínculo y desarrollo** — piel con piel, apego, primeros estímulos y reflejos.
- **Bienestar de los padres** — cansancio, baby blues, apoyo en pareja, pedir ayuda.

**Los 30 días ya están redactados.** Si editas contenido, mantén el tono cercano y empático,
y respeta la estructura del objeto (`dia`, `titulo`, `resumen`, `retos[]`, `consejo`).
El producto **no sustituye al pediatra** y así lo dice el footer: nada de contenido que
suene a diagnóstico.

## Skills del proyecto

- **`features`** (`.claude/skills/features/SKILL.md`) — Se usa al **iniciar un nuevo
  feature**. Antes de escribir código, hace preguntas para eliminar la ambigüedad y luego
  presenta 2 o 3 alternativas/enfoques para que el usuario decida cómo implementarlo.
  Actívalo siempre que se arranque una funcionalidad nueva todavía sin definir del todo.

- **`design-spec`** (`.claude/skills/design-spec/SKILL.md`) — Se usa **una vez que ya hay
  claridad** sobre el problema y lo que se quiere construir, y antes de programar. Redacta
  una especificación desde el punto de vista del usuario y la guarda en
  `docs/specs/YYYY-MM-DD-title.md` (overview, usuarios objetivo, contexto del problema,
  alcance v1, comportamiento esperado, errores y mitigaciones). Termina en un **approval
  gate**: el usuario itera la spec o la aprueba para seguir.

- **`design-plan`** (`.claude/skills/design-plan/SKILL.md`) — Se usa **una vez que el usuario
  aprobó la spec**. Convierte la spec en un plan de implementación accionable y lo guarda en
  `docs/plans/YYYY-MM-DD-title.md` (objetivo, contexto del problema, spec de referencia,
  lista de tareas detalladas). Actívalo antes de empezar a programar.

- **`verify-after-changes`** (`.claude/skills/verify-after-changes/SKILL.md`) — Se usa
  **cuando la implementación se considera terminada**. Levanta el servidor, prueba 5 casos
  importantes directamente en el navegador, compara el resultado contra el plan y la spec, y
  decide: arreglar lo que falle o dar luz verde. Actívalo antes de dar por bueno cualquier
  feature.

### Flujo de trabajo para un feature nuevo

Salvo cambios triviales, sigue este orden y no te lo saltes:

1. **`features`** — despeja la ambigüedad y el usuario decide el enfoque.
2. **`design-spec`** — congela esa decisión en `docs/specs/` desde la óptica del usuario.
   Termina en un approval gate: el usuario itera o aprueba la spec.
3. **`design-plan`** — con la spec aprobada, genera el plan de tareas en `docs/plans/`.
4. **Código** — implementa siguiendo el plan y la spec.
5. **`verify-after-changes`** — prueba los cambios en el navegador y compara con el plan y la
   spec antes de dar el feature por terminado.

Así cada funcionalidad se define, documenta, planea, implementa y verifica de forma
consistente. La spec no avanza al plan sin la aprobación explícita del usuario.

## Historial de decisiones (docs/)

Las specs y planes en `docs/` son el registro de por qué las cosas son como son. Ojo: los
documentos viejos pueden estar **superados** por decisiones posteriores.

- `docs/specs/2026-07-11-cuentas-signup-login.md` — cuentas como demo local con hasheo casero.
  **Superada** por la migración a Supabase; se conserva como historia.
- `docs/specs/2026-07-11-migracion-supabase.md` + `docs/plans/2026-07-11-migracion-supabase.md`
  — leads, cuentas y progreso en Supabase. Sigue siendo la referencia de **cómo funciona el
  backend**, con dos matices: (a) la spec decía que lead y cuenta eran flujos separados y que
  el lead no pedía contraseña — en el código final se **unificaron** en un solo formulario que
  crea cuenta y lead a la vez; (b) todo lo que dice sobre una sola página quedó **superado**
  por la separación en dos.
- `docs/specs/2026-07-14-landing-createaccount-signout.md` +
  `docs/plans/2026-07-14-landing-createaccount-signout.md` — la separación en **landing pública
  + recorrido privado**, con redirección al entrar y limpieza al salir. **Es la fuente de verdad
  de la navegación y del ciclo de sesión actual.** Ahí está también el porqué de las dos
  decisiones no obvias: el vistazo de 3 días en la landing, y el no-rebote con el botón "atrás".

## Convenciones de trabajo

- **Idioma del producto:** español (textos de UI y contenido). Los comentarios de código van
  en español.
- **Mobile-first:** diseñar primero para móvil; muchos padres lo usarán en el teléfono.
- Mantener el proyecto simple: **no introducir librerías, frameworks ni herramientas de build**
  sin una razón clara. Todo se resuelve con vanilla y Supabase.
- Usar las variables CSS del design system para colores/espaciados/radios; no colores literales.
- **Nunca bloquear al usuario por un fallo de red.** El patrón del proyecto es optimista: la UI
  responde ya, se guarda en `localStorage` como respaldo, y la nube se sincroniza en segundo
  plano (best-effort). Ver el envío del lead y el toggle de progreso en `app.js`.
- Los mensajes de error se muestran junto al campo, con tono cálido, y **no se pierde lo que el
  usuario escribió**. En login, el error es genérico a propósito (no revelar si falló el correo
  o la contraseña).

## Decisiones pendientes por confirmar con Nicolás

- **Chequeo de disponibilidad de la marca "Nesting":** dominio, trademark (USPTO / SIC), app
  stores y redes. Ver la lista en [name-creation.md](name-creation.md). El nombre sigue siendo
  provisional hasta que pase ese filtro.
- **`Nesting Design System-handoff.zip`** está en la raíz **sin descomprimir**. Falta decidir
  si se integra formalmente o se elimina.
- **Recuperación de contraseña y confirmación de correo:** Supabase los deja listos para
  activar, pero no están cableados en la UI. ¿Entran en la próxima versión?
- **Deuda de naming `Nido` → `Nesting`** en el código interno: ¿se hace la limpieza o se deja?

### Resueltas

- **Nombre de la app:** Nesting (provisional, pendiente el chequeo de disponibilidad).
- **Destino de los leads:** tabla `leads` de Supabase; se consultan desde su panel.
- **Backend:** Supabase (Auth + Postgres + RLS). Ya no es una app solo-local.
- **Contenido de los 30 días:** redactado completo en `js/content.js`.
- **Categorías de los retos:** definidas (ver arriba).
- **Campos del formulario:** definidos, e incluyen contraseña (el registro crea la cuenta).
- **Progreso:** ligado a la cuenta en Supabase, con fusión del progreso de invitado al entrar.
- **Paleta y tipografías:** paleta Tierra + Baloo 2 / Nunito Sans, en variables CSS.
