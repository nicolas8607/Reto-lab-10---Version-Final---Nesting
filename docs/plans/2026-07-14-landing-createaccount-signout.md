# Plan — Dos páginas: landing pública y recorrido privado

_Fecha: 2026-07-14_

## 1. Objetivo

Partir Nesting en dos páginas con propósitos distintos: `index.html` (landing pública que
explica y convence, con el formulario de creación de cuenta y el modal de login) y
`recorrido.html` (área privada con los 30 días, el progreso y los datos de la cuenta). Crear
cuenta o iniciar sesión lleva a la página privada; cerrar sesión devuelve a la landing y deja
este navegador limpio.

## 2. Contexto del problema

Hoy todo vive en `index.html` y los 30 días están abiertos a cualquiera. Eso rompe tres cosas:
el registro (objetivo del negocio) es opcional porque el contenido ya está servido; el usuario
que vuelve tiene que atravesar la explicación y el formulario cada día para llegar a lo suyo; y
la landing no puede prometer nada que no esté ya regalando. Separar las páginas convierte el
contenido en el premio del registro y le da al que vuelve una casa propia.

El detalle completo (usuarios, flujos, casos borde) está en la spec.

## 3. Spec de referencia

[docs/specs/2026-07-14-landing-createaccount-signout.md](../specs/2026-07-14-landing-createaccount-signout.md)

**La spec manda.** Ante cualquier duda de comportamiento (qué ve el usuario, qué pasa cuando
algo falla), la fuente de verdad es ella, no este plan. Este plan cubre la spec completa.

### Decisiones de implementación que la spec dejó abiertas

Dos huecos que la spec no cerraba y que aquí se resuelven así (si no te convencen, se ajusta la
spec antes de codear):

1. **El "vistazo" de la landing** son **3 tarjetas de muestra (días 1, 2 y 3)** no clicables, más
   una cuarta tarjeta con candado que dice "+27 días te esperan dentro". Tocar cualquiera lleva al
   formulario. Así la landing no necesita el modal de día en absoluto.
2. **El usuario con sesión que abre la landing.** La spec pedía dos cosas en tensión: que el que
   vuelve entre directo, y que el botón "atrás" del navegador no se rompa. Se resuelven ambas:
   se redirige automáticamente al recorrido **salvo que la navegación sea "atrás/adelante"**
   (`performance.getEntriesByType('navigation')[0].type === 'back_forward'`). En ese caso la
   landing se queda quieta y muestra "Ir a mi recorrido".

## 4. Tareas a implementar

### Estructura de archivos al terminar

```
index.html          # landing pública (modificado)
recorrido.html      # área privada (NUEVO)
js/supabase-client.js   # sin cambios
js/content.js           # sin cambios
js/comun.js         # NUEVO — utilidades compartidas, limpieza local, redirecciones
js/landing.js       # NUEVO — categorías, vistazo, registro (sale de app.js)
js/recorrido.js     # NUEVO — días, progreso, modal, cabecera del bebé (sale de app.js)
js/auth.js          # MODIFICADO — login, perfil, logout, guard de sesión
js/app.js           # SE ELIMINA (su contenido se reparte)
```

**Orden de carga** — `index.html`: supabase-js (CDN) → `supabase-client.js` → `content.js` →
`comun.js` → `landing.js` → `auth.js`. **`recorrido.html`**: igual pero con `recorrido.js` en
lugar de `landing.js`.

No se toca el esquema de Supabase: ni tablas, ni RLS, ni `merge_progreso()`.

---

- [x] **1. Crear `js/comun.js` — el suelo compartido por las dos páginas**

  **Qué hacer:** un IIFE que exponga `window.NIDO_UTIL` con lo que hoy está duplicado o
  disperso en `app.js` y `auth.js`. Es lo primero porque todo lo demás lo usa.

  **Dónde:** `js/comun.js` (nuevo).

  **Detalle relevante:**
  - Claves: `LS_LEAD = 'nido:lead'`, `LS_PROGRESO = 'nido:progreso'` (mismos nombres de hoy; no
    renombrar a "nesting": es la deuda de naming que `CLAUDE.md` pide no hacer a medias).
  - Utilidades que se mudan tal cual desde `app.js`: `leerJSON`, `guardarJSON`, `getProgreso`,
    `setProgreso`, `getLead`, `diaActualDelBebe`, `mostrarToast`, `renderIconos`, `iconoHTML`,
    `mostrarError` / `limpiarError` de campo.
  - **Nuevo — `limpiarDatosLocales()`:** borra `nido:lead` y `nido:progreso`. Como red de
    seguridad, borra también cualquier clave que empiece por `sb-` (el token de Supabase), por si
    `signOut()` falló y dejó la sesión pegada.
  - **Nuevo — `irALanding(opts)`:** `window.location.replace('index.html')`. Con `replace`, no
    con `href`: así el recorrido no queda en el historial y "atrás" no lo devuelve. Acepta
    `{ motivo: 'sesion' }` para añadir `?sesion=expirada` a la URL.
  - **Nuevo — `irARecorrido()`:** `window.location.href = 'recorrido.html'`.
  - **Nuevo — `sesionInicial()`:** devuelve una promesa con el `user` de la sesión recordada (o
    `null`), leyendo `SB.auth.getSession()`. Si no hay cliente Supabase, resuelve `null`.
  - **Nuevo — `esNavegacionAtras()`:** `true` si la página se abrió con el botón atrás/adelante.
  - **Nuevo — `paginaActual()`:** lee `document.body.dataset.pagina` (`'landing'` | `'recorrido'`).

  **Cómo se verá que quedó lista:** desde la consola, `NIDO_UTIL.diaActualDelBebe('2026-07-10')`
  devuelve `5`, y `NIDO_UTIL.limpiarDatosLocales()` deja `localStorage` sin claves `nido:*`.

---

- [x] **2. Crear `recorrido.html` — el área privada**

  **Qué hacer:** la página nueva. Nace de mover secciones de `index.html`, no de inventarlas.

  **Dónde:** `recorrido.html` (nuevo).

  **Detalle relevante:**
  - `<body data-pagina="recorrido">`.
  - **Pantalla de pre-carga** (`#pre-carga`): visible por defecto, con la marca y un texto breve
    ("Un momento…"). El `<main>` arranca con `hidden`. Nada del recorrido se pinta hasta saber si
    hay sesión — la spec prohíbe explícitamente el parpadeo de contenido privado.
  - **Cabecera:** marca (enlaza a `recorrido.html`, no a la landing) + `#nav-auth` (lo rellena
    `auth.js`: "Hola, X" que abre el perfil, y "Cerrar sesión").
  - **Sección "mi cabecera"** (`.mi-cabecera`, nueva): saludo con el nombre (`#saludo`), y una
    línea con el bebé y su día del primer mes (`#estado-bebe`).
  - **Progreso:** se mueve tal cual desde `index.html` (`#progreso-barra`, `#progreso-fill`,
    `#progreso-label`) y se añade `#progreso-vacio` para el estado sin días leídos.
  - **Recorrido:** `#dias-grid`, tal cual.
  - **Modal de día:** se mueve entero desde `index.html` (`#modal-dia` y todos sus ids).
  - **Modal de auth:** se mueve **solo la vista de perfil** (`#auth-vista-perfil`, con su form,
    el correo de solo lectura y `#perfil-logout`). La vista de login **no** va aquí.
  - **Toast** (`#toast`) y **footer** (con el aviso de que no sustituye al pediatra).
  - Scripts en el orden de arriba, con `recorrido.js`.

  **Cómo se verá que quedó lista:** abierta con sesión, muestra saludo, progreso y los 30 días; sin
  sesión, no llega a pintarse nada (lo garantiza la tarea 6).

---

- [x] **3. Podar `index.html` — la landing deja de entregar el contenido**

  **Qué hacer:** quitar de la landing todo lo que se mudó a la página privada y poner en su lugar
  el vistazo.

  **Dónde:** `index.html`.

  **Detalle relevante:**
  - `<body data-pagina="landing">`.
  - **Se va:** la sección `#recorrido` completa (grid de 30 días + barra de progreso), el
    `#modal-dia` entero, la vista de perfil del modal de auth (`#auth-vista-perfil`), y el bloque
    de éxito del registro (`#registro-exito`, `#exito-titulo`, `#exito-mensaje`, `#btn-editar`).
    Ese estado de "¡Listo!" ya no existe: el registro te deja **dentro**.
  - **Se queda:** hero, `#categorias`, el formulario `#form-registro` intacto (mismos campos, mismos
    ids), el modal de auth **solo con la vista de login**, el toast y el footer.
  - **Entra — sección `#vistazo`** (reemplaza a `#recorrido`): título, texto que promete los 30 días,
    un contenedor `#vistazo-grid` que `landing.js` rellena, y una línea de cierre con CTA al
    formulario. El link del nav "El recorrido" ahora apunta a `#vistazo`.
  - **Entra — bloque `#registro-con-sesion`** (oculto por defecto): para el usuario que ya tiene
    sesión y aterriza aquí. Dice que ya tiene cuenta y ofrece un botón "Ir a mi recorrido". Se
    muestra en lugar del formulario (tarea 5).
  - Scripts en el orden de arriba, con `landing.js`.

  **Cómo se verá que quedó lista:** sin sesión, la landing no permite abrir ningún día ni marcar
  nada; no queda ni rastro del grid de 30 días ni del modal de día.

---

- [x] **4. Crear `js/recorrido.js` — la lógica del área privada**

  **Qué hacer:** extraer de `app.js` todo lo que vive en la página privada, y añadir la cabecera
  personalizada.

  **Dónde:** `js/recorrido.js` (nuevo), usando `window.NIDO_UTIL`.

  **Detalle relevante:**
  - **Se muda desde `app.js` casi sin cambios:** `pintarDias`, `actualizarProgresoUI`, `abrirModal`,
    `cerrarModal`, `sincronizarBotonLeido`, `toggleLeido`, `guardarProgresoRemoto`, y el listener de
    `nido:auth` que llama a `merge_progreso` al iniciar sesión (se conserva **tal cual**: es la red
    de seguridad que decidimos mantener).
  - El progreso se sigue escribiendo **primero en `localStorage` y luego en Supabase** (patrón
    optimista del proyecto): marcar un día nunca espera a la red.
  - **Nuevo — `pintarMiCabecera(perfil)`:** el saludo y el estado del bebé salen del **perfil de la
    cuenta** (`nombre`, `bebe`, `nacimiento`), no del lead. Casos que hay que cubrir, de la spec:
    - Día 1–30 → "Hoy es el **día N** de Emilia" y la tarjeta N lleva la etiqueta "Hoy".
    - Fecha futura (aún no nace) → mensaje de espera; la tarjeta del Día 1 se destaca con la
      etiqueta **"Empieza aquí"** en vez de "Hoy".
    - Pasado el día 30 → felicitación por el mes cumplido, ningún día marcado como "Hoy", el
      recorrido queda completo para releer.
    - Perfil que no cargó (falla la red) → saludo genérico "¡Hola!" y, si hay `nido:lead` local, se
      usa como respaldo para el bebé y la fecha. Nunca se bloquea la página por esto.
  - **Estado vacío del progreso:** con 0 días leídos, `#progreso-vacio` acompaña sin regañar
    ("Aún no has marcado ningún día. Empieza por el que te toca hoy 💛").
  - Escucha `nido:auth`: si llega `user = null` (la sesión caducó, o se cerró en otra pestaña),
    llama a `NIDO_UTIL.irALanding({ motivo: 'sesion' })`.

  **Cómo se verá que quedó lista:** con sesión, se ve el saludo con el nombre real, el día correcto
  del bebé, y marcar un día actualiza la tarjeta y la barra al instante.

---

- [x] **5. Crear `js/landing.js` — la lógica de la landing**

  **Qué hacer:** extraer de `app.js` las categorías y el registro, añadir el vistazo, y cambiar el
  final del registro: en vez de mostrar el estado de éxito, **redirigir**.

  **Dónde:** `js/landing.js` (nuevo).

  **Detalle relevante:**
  - **Se muda desde `app.js` sin cambios:** `pintarCategorias`, `validar` (las 5 reglas: al menos un
    nombre, correo válido, contraseña ≥ 6, nombre del bebé, fecha no futura), `enviarAServicio`
    (insert del lead en la tabla `leads`, best-effort), `mostrarMensajeRegistro`, y el limpiado de
    errores al escribir.
  - **Nuevo — `pintarVistazo()`:** las 3 tarjetas de muestra (días 1–3) con el mismo look de
    `dia-card` pero **no clicables** para abrir nada, más la tarjeta con candado ("+27 días te
    esperan dentro"). Tocar cualquiera hace scroll a `#registro` y enfoca el primer campo.
  - **Cambia — el submit del registro.** El flujo se mantiene (`NIDO_AUTH.crearCuenta()` → si va
    bien, `enviarAServicio()` + guardar `nido:lead`), pero **termina en
    `NIDO_UTIL.irARecorrido()`**. Se elimina `mostrarEstadoExito`, `mensajeExito`, `rehidratar` y el
    handler de `#btn-editar` (ese estado ya no existe).
    - Si el registro **falla**, no hay redirección: el botón se rehabilita, el error se muestra
      (junto al campo o bajo el botón) y **no se pierde nada de lo escrito**. "Ya existe una cuenta
      con este correo" sigue invitando a iniciar sesión.
    - El guardado del lead es best-effort: **si falla, el usuario entra igual** (la cuenta ya existe).
  - **Nuevo — guard de entrada:** al cargar, `NIDO_UTIL.sesionInicial()`:
    - Hay sesión y **no** es navegación atrás → `NIDO_UTIL.irARecorrido()`.
    - Hay sesión y **sí** es navegación atrás → se queda: oculta `#form-registro`, muestra
      `#registro-con-sesion`, y la cabecera dirá "Ir a mi recorrido" (tarea 6).
    - No hay sesión → landing normal. Si la URL trae `?sesion=expirada`, se muestra un toast cálido
      ("Inicia sesión para volver a tu recorrido") y se abre el modal de login.

  **Cómo se verá que quedó lista:** un registro válido termina en `recorrido.html` sin pasos
  intermedios; uno inválido se queda en el formulario con los datos escritos intactos.

---

- [x] **6. Adaptar `js/auth.js` — una sola pieza de sesión para las dos páginas**

  **Qué hacer:** `auth.js` se carga en ambas páginas y ya no asume que el modal tiene las dos
  vistas. Cambia además el logout y la cabecera.

  **Dónde:** `js/auth.js`.

  **Detalle relevante:**
  - **Tolerar vistas ausentes:** en la landing solo existe `#auth-vista-login`; en el recorrido solo
    `#auth-vista-perfil`. `mostrarVista`, `abrirAuth` y los `addEventListener` deben aguantar que la
    otra no exista (hoy `if (!modal) return;` ya protege el caso extremo; hay que extender el mismo
    cuidado a cada referencia).
  - **`pintarCabecera()` se ramifica por página** (`NIDO_UTIL.paginaActual()`):
    - Landing, sin sesión → botón "Iniciar sesión" (abre el modal).
    - Landing, con sesión → botón "Ir a mi recorrido".
    - Recorrido → "Hola, X" (abre el perfil) + "Cerrar sesión". Como hoy.
  - **Login exitoso → redirección.** Hoy `manejarLogin` cambia a la vista de perfil; ahora, tras
    entrar bien, cierra el modal y llama a `NIDO_UTIL.irARecorrido()`. El error sigue siendo
    **genérico** ("Correo o contraseña incorrectos") y no se pierde lo escrito.
  - **`cerrarSesion()` — el corazón de la tarea 3 de la spec:**
    1. `SB.auth.signOut()`, esperando como mucho ~1,5 s (si la red no responde, se sigue igual).
    2. `NIDO_UTIL.limpiarDatosLocales()` → borra `nido:lead`, `nido:progreso` y, de respaldo, las
       claves `sb-*`.
    3. `NIDO_UTIL.irALanding()` con `location.replace`, para que "atrás" no vuelva al recorrido.
    - Antes de salir, un toast que tranquilice: "Tu avance queda guardado en tu cuenta 💛".
    - **No se borra nada del servidor.** Progreso y perfil siguen intactos en Supabase.
  - **El evento `nido:auth` ahora lleva el perfil:** `{ detail: { user, perfil } }`, y se emite otra
    vez cuando `cargarPerfil()` resuelve (para que la cabecera del recorrido se complete cuando
    llegan los datos). Se añade `NIDO_AUTH.getPerfil()` a la API pública. Se mantiene la regla de
    `CLAUDE.md`: `app`/`landing`/`recorrido` y `auth` se hablan **solo** por el evento y por
    `window.NIDO_AUTH`.
  - **Guard del área privada:** en `recorrido.html`, cuando `onAuthStateChange` / `sesionInicial()`
    resuelvan **sin usuario**, redirigir a la landing con `?sesion=expirada`. Cuando sí haya usuario,
    esconder `#pre-carga` y revelar el `<main>`.

  **Cómo se verá que quedó lista:** abrir `recorrido.html` sin sesión devuelve a la landing sin
  enseñar nada; cerrar sesión deja `localStorage` sin claves `nido:*` y aterriza en la landing con
  el formulario vacío.

---

- [x] **7. Borrar `js/app.js`**

  **Qué hacer:** eliminar el archivo una vez que `comun.js`, `landing.js` y `recorrido.js` cubren
  todo lo suyo. Comprobar que ningún HTML lo sigue cargando.

  **Dónde:** `js/app.js`, `index.html`, `recorrido.html`.

  **Cómo se verá que quedó lista:** ninguna página lo referencia y la consola no reporta 404.

---

- [x] **8. Estilos de las piezas nuevas**

  **Qué hacer:** añadir lo que las dos páginas necesitan, **usando las variables CSS de `:root`**
  (nada de colores literales; si falta un color, se añade una variable).

  **Dónde:** `css/styles.css`.

  **Detalle relevante:**
  - `#pre-carga` — pantalla de espera del área privada: centrada, cálida, breve. Sin spinners
    agresivos.
  - `.mi-cabecera` — el saludo y el estado del bebé de la página privada. Mobile-first: legible de
    un vistazo con el teléfono en una mano.
  - `.vistazo` / `.dia-card--muestra` / `.dia-card--bloqueada` — las tarjetas de la landing. La
    bloqueada, con candado (Lucide `lock`), debe leerse como una promesa, no como un castigo.
  - `#registro-con-sesion` — el bloque para el usuario que ya entró.
  - `#progreso-vacio` — el estado sin días leídos.
  - `.dia-card__hoy-tag` ya existe; solo cambia su texto ("Hoy" / "Empieza aquí").

  **Cómo se verá que quedó lista:** ambas páginas se ven coherentes en móvil y escritorio, con la
  misma paleta Tierra y sin saltos de estilo entre una y otra.

---

- [x] **9. Actualizar `CLAUDE.md`**

  **Qué hacer:** el archivo describe **lo que hay**, así que se actualiza cuando el código exista
  (no antes). Tocan cuatro puntos: la **estructura del proyecto** (dos HTML, los nuevos `js/`), el
  **orden de carga de scripts** (ahora distinto por página), la **funcionalidad actual** (registro y
  login redirigen; cerrar sesión limpia y vuelve), y el **historial de decisiones** (añadir esta
  spec y este plan).

  **Dónde:** `CLAUDE.md`.

  **Cómo se verá que quedó lista:** alguien que llegue nuevo al proyecto entiende, solo leyendo
  `CLAUDE.md`, que hay dos páginas y cuál es la puerta entre ellas.

---

- [x] **10. Verificar en el navegador**

  **Qué hacer:** levantar un servidor estático (`python -m http.server`; recuerda que por `file://`
  no funciona Auth) y correr la skill **`verify-after-changes`** contra estos cinco casos, que son
  los que la spec promete:

  1. **Visitante nuevo:** la landing no deja abrir ningún día ni marcar nada; el vistazo empuja al
     formulario.
  2. **Registro válido:** crea la cuenta, guarda el lead y **aterriza en el recorrido**, con el día
     correcto del bebé y el saludo con su nombre.
  3. **Login:** desde el modal de la landing, entrar bien lleva al recorrido; entrar mal muestra el
     error genérico sin perder lo escrito.
  4. **Puerta cerrada:** abrir `recorrido.html` sin sesión devuelve a la landing **sin parpadeo** de
     contenido privado.
  5. **Cerrar sesión:** vuelve a la landing, `localStorage` queda sin `nido:lead` ni `nido:progreso`,
     el formulario está vacío y sin estado de bienvenida — y al volver a iniciar sesión, **el
     progreso sigue ahí** (vive en la cuenta, no en el navegador).

  **Cómo se verá que quedó lista:** los cinco casos pasan; lo que falle se arregla antes de dar el
  feature por terminado.

---

## 5. Lo que la verificación encontró (2026-07-14)

Los cinco casos pasan. Tres cosas salieron mal durante las pruebas y se arreglaron **antes** de dar
luz verde; quedan aquí porque son trampas fáciles de repetir:

1. **La contraseña se guardaba en `localStorage`** dentro de `nido:lead`. Venía heredado del
   `app.js` original (guardaba el objeto del formulario entero). Ahora el espejo local del lead se
   construye campo a campo, **sin `password`**.
2. **`window.NIDO_AUTH` no existe todavía cuando arranca `landing.js`.** `auth.js` se carga
   después, y una promesa resuelta durante `landing.js` corre su callback antes de que `auth.js`
   se ejecute. La landing consultaba la sesión por su cuenta y la llamada a `abrirLogin()` se
   perdía en silencio. Ahora la landing **espera el evento `nido:auth`**.
3. **Carrera entre el aviso de sesión y el guardado del lead.** Al crear la cuenta, `auth.js`
   emite `nido:auth`, y el nuevo listener de la landing redirigía al recorrido **antes** de que el
   `insert` en `leads` terminara — habría matado el objetivo del negocio. Se blindó con una
   bandera (`registrando`): durante el registro, quien decide la salida es el submit, y solo
   después de guardar el lead.
