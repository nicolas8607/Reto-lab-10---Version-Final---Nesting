# Plan de implementación — Cuentas: signup, login y perfil

_Fecha: 2026-07-11_

## 1. Objetivo

Al terminar este plan, un papá o mamá podrá **crear una cuenta** (correo + contraseña +
sus datos), **iniciar sesión**, mantener la **sesión recordada** en el navegador, ver y
**editar su perfil**, y **cerrar sesión** — todo en un **modal** sobre `index.html`, sin
backend, con la contraseña guardada **hasheada** y un aviso visible de demo local.

## 2. Contexto del problema

Hoy Nido no tiene noción de "quién es esta persona": los datos viven sueltos por
navegador. Una cuenta local da pertenencia ("este es mi Nido") y sienta la base para
personalizar más adelante. Es una **demo**: la seguridad no es de producción y se avisa
de ello. El sistema de cuentas es **independiente** del formulario de leads, que sigue
funcionando igual.

## 3. Spec de referencia

Fuente de verdad: [docs/specs/2026-07-11-cuentas-signup-login.md](../specs/2026-07-11-cuentas-signup-login.md).
Ante cualquier duda de comportamiento, **manda la spec**. Este plan cubre la totalidad
del alcance v1 de esa spec. Nada aquí liga el progreso de 30 días a la cuenta (fuera de
alcance).

**Convenciones existentes a respetar** (de `js/app.js`):
- Código en un IIFE `(function(){ 'use strict'; ... })()`, sin dependencias.
- Helpers `leerJSON(clave, def)` / `guardarJSON(clave, valor)` para `localStorage`.
- Claves con prefijo `nido:`.
- Patrón de modal (overlay + panel + cerrar con X/overlay/Escape) como `#modal-dia`.
- `mostrarToast(msg)` para confirmaciones breves.
- Estilos con variables CSS de la paleta cálida en `css/styles.css`.

## 4. Tareas a implementar

- [ ] **1. Definir el modelo de datos y las claves de `localStorage`.**
  - **Dónde:** `js/auth.js` (nuevo archivo, cargado antes de `app.js`).
  - **Detalle:** Claves nuevas `nido:cuentas` (objeto/array de cuentas indexadas por
    correo en minúsculas) y `nido:sesion` (correo de la sesión activa). Cada cuenta:
    `{ email, nombre, bebe, nacimiento, salt, hash, creadaEn }`. **Nunca** guardar la
    contraseña en texto plano. Reutilizar `leerJSON`/`guardarJSON` (extraerlos a un
    lugar compartido o replicar el mismo patrón defensivo con try/catch).
  - **Listo cuando:** existen funciones para leer/escribir cuentas y sesión, y una cuenta
    de prueba se persiste y se recupera correctamente desde la consola.

- [ ] **2. Implementar el hasheo de contraseña con Web Crypto.**
  - **Dónde:** `js/auth.js`.
  - **Detalle:** Función `async hashPassword(password, saltHex)` usando
    `crypto.subtle.digest('SHA-256', ...)` sobre `salt + password`; generar salt aleatorio
    con `crypto.getRandomValues` (guardado en hex). Función `verificar(password, cuenta)`
    que re-hashea con el salt guardado y compara. Manejar el caso de que `crypto.subtle`
    no exista (contexto no seguro): mostrar aviso y no permitir crear cuenta.
  - **Listo cuando:** crear y verificar una contraseña de prueba devuelve el hash esperado
    y `verificar` da `true` con la correcta y `false` con la incorrecta.

- [ ] **3. Maquetar el modal de autenticación en el HTML.**
  - **Dónde:** `index.html`.
  - **Detalle:** Un solo `#modal-auth` (mismo patrón que `#modal-dia`: overlay + panel +
    botón cerrar) con **tres vistas** conmutables dentro: **login**, **signup** y
    **perfil**. Campos:
    - Login: correo, contraseña.
    - Signup: correo, contraseña, tu nombre, nombre del bebé, fecha de nacimiento.
    - Perfil: correo (solo lectura), tu nombre, nombre del bebé, fecha de nacimiento +
      botones "Guardar cambios" y "Cerrar sesión".
    - Enlaces para alternar login↔signup. `<span class="field-error" data-error-for="...">`
      por campo, siguiendo el patrón del form de leads. Incluir el **aviso de demo local**
      ("Nido es una demo, no uses una contraseña real") visible en login y signup.
  - **Listo cuando:** el modal existe en el DOM (oculto por defecto) con las tres vistas y
    todos los campos y mensajes de error vacíos.

- [ ] **4. Añadir el acceso en la cabecera y su estado según sesión.**
  - **Dónde:** `index.html` (nav) + `js/auth.js`.
  - **Detalle:** En `.site-nav`, un contenedor que muestre:
    - **Sin sesión:** botón "Iniciar sesión" (abre el modal en vista login).
    - **Con sesión:** saludo/acceso a "Mi perfil" (abre modal en vista perfil) + "Cerrar
      sesión". Una función `pintarCabecera()` actualiza esto según haya `nido:sesion`.
  - **Listo cuando:** al recargar con y sin sesión activa, la cabecera muestra el estado
    correcto y los botones abren la vista correspondiente.

- [ ] **5. Estilar el modal de auth y los estados de la cabecera.**
  - **Dónde:** `css/styles.css`.
  - **Detalle:** Reutilizar variables de la paleta y el estilo del modal de día y de los
    campos del form de leads (`.field`, `.field-error`, `.invalido`, botones). Asegurar
    **mobile-first**, buen contraste, esquinas redondeadas y aire. El aviso de demo con
    un estilo discreto (tipo nota). Las tres vistas ocupan el mismo panel; solo una
    visible a la vez.
  - **Listo cuando:** el modal se ve cuidado y coherente con Nido en móvil y escritorio,
    en las tres vistas.

- [ ] **6. Implementar la lógica de signup.**
  - **Dónde:** `js/auth.js`.
  - **Detalle:** Al enviar el form de signup: validar (correo con el mismo regex del form
    de leads; contraseña **≥ 6**; nombre, bebé y fecha requeridos; fecha **no futura**,
    reutilizando/replicando `diaActualDelBebe`/validación de fecha existente). Si el correo
    **ya existe** en `nido:cuentas`, error claro invitando a iniciar sesión y no
    sobrescribir. Si todo ok: hashear, guardar la cuenta, **iniciar sesión** (set
    `nido:sesion`), y mostrar la **vista perfil** con saludo cálido. Limpiar errores al
    escribir (patrón del form de leads).
  - **Listo cuando:** crear una cuenta nueva la persiste, deja la sesión iniciada y muestra
    el perfil; intentar crear con un correo repetido muestra el aviso y no duplica.

- [ ] **7. Implementar la lógica de login.**
  - **Dónde:** `js/auth.js`.
  - **Detalle:** Al enviar el form de login: buscar la cuenta por correo, `verificar` la
    contraseña. Si coincide → set `nido:sesion`, mostrar vista perfil, actualizar
    cabecera. Si no (correo inexistente o contraseña mala) → mensaje **genérico** "Correo o
    contraseña incorrectos" sin revelar cuál falló; **no** borrar lo escrito.
  - **Listo cuando:** login con credenciales correctas entra al perfil; con incorrectas
    muestra el mensaje genérico y conserva lo escrito.

- [ ] **8. Implementar sesión recordada y rehidratación.**
  - **Dónde:** `js/auth.js` (init).
  - **Detalle:** Al cargar la página, leer `nido:sesion`; si hay una cuenta válida asociada,
    tratar al usuario como logueado (cabecera en modo sesión). Si `nido:sesion` apunta a una
    cuenta inexistente o los datos están corruptos, tratar como **sin sesión** sin errores
    visibles (limpiar la sesión colgada).
  - **Listo cuando:** tras iniciar sesión y recargar, el usuario sigue reconocido; con datos
    corruptos, vuelve a estado anónimo sin romperse.

- [ ] **9. Implementar la vista de perfil: ver, editar y cerrar sesión.**
  - **Dónde:** `js/auth.js`.
  - **Detalle:** Al abrir perfil, precargar los campos con los datos de la cuenta activa;
    correo en **solo lectura**. "Guardar cambios": validar (nombre/bebé/fecha requeridos,
    fecha no futura), persistir en la cuenta y confirmar con `mostrarToast('Datos
    actualizados 💛')`. "Cerrar sesión": borrar `nido:sesion`, actualizar cabecera al estado
    anónimo y cerrar el modal.
  - **Listo cuando:** editar y guardar persiste los cambios (siguen tras recargar); cerrar
    sesión devuelve al estado anónimo.

- [ ] **10. Cablear la apertura/cierre del modal y las transiciones entre vistas.**
  - **Dónde:** `js/auth.js`.
  - **Detalle:** Función `abrirAuth(vista)` que muestra el modal en la vista indicada
    (login/signup/perfil). Cerrar con X, overlay y **Escape** (mismo patrón que `#modal-dia`;
    cerrar **no** cierra sesión). Manejar el foco al abrir (accesibilidad) como en el modal
    de día. Enlaces login↔signup limpian errores al cambiar de vista.
  - **Listo cuando:** el modal abre en la vista correcta, alterna login/signup, y cierra por
    los tres medios sin afectar la sesión.

- [ ] **11. Enlazar `auth.js` en `index.html` y evitar colisiones con `app.js`.**
  - **Dónde:** `index.html`.
  - **Detalle:** Cargar `js/auth.js` después de `content.js` y de `app.js` (o antes, según
    dependencias; auth es independiente del contenido). Confirmar que no pisa IDs, variables
    globales ni claves de `localStorage` del código existente (`nido:lead`, `nido:progreso`
    se mantienen intactos). No romper el formulario de leads ni el recorrido.
  - **Listo cuando:** con auth cargado, el resto de la landing (leads, progreso, modal de
    día) sigue funcionando exactamente igual.

- [ ] **12. Verificación manual final (previa a `verify-after-changes`).**
  - **Dónde:** navegador (servidor estático).
  - **Detalle:** Recorrer los 5 flujos clave: (1) crear cuenta → queda logueado en perfil;
    (2) recargar → sigue reconocido; (3) cerrar sesión → estado anónimo; (4) login correcto
    e incorrecto; (5) editar perfil y persistir. Revisar consola sin errores y móvil.
  - **Listo cuando:** los cinco flujos pasan y coinciden con el comportamiento de la spec.

---

**Siguiente paso:** implementar las tareas en orden y, al terminar, correr la skill
`verify-after-changes` para probar en el navegador contra esta spec y este plan.
