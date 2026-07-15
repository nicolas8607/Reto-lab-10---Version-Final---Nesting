# Cuentas de usuario: signup, login y perfil

_Fecha: 2026-07-11_

## 1. Overview

Nido tendrá un sistema de **cuentas de usuario** sencillo: un papá o mamá podrá
**crear una cuenta con su correo y una contraseña**, **iniciar sesión** y, ya dentro,
acceder a una **página de perfil** donde ve y edita sus datos (su nombre, el nombre de
su bebé y la fecha de nacimiento). La sesión queda recordada en ese navegador, así que
al volver, Nido lo reconoce sin pedirle datos de nuevo.

Todo funciona **sin backend**: las cuentas y la sesión viven en el navegador
(`localStorage`). Es una **demo local**; se avisa claramente que no debe usarse con
contraseñas reales.

## 2. Usuarios objetivo

- **Papá o mamá primerizo** que ya conoce Nido y quiere un espacio "suyo": entrar,
  guardar los datos de su bebé y volver a encontrarlos tal cual los dejó. Llega cansado,
  con poco tiempo y a veces desde el teléfono con el bebé en brazos, así que el flujo
  debe ser corto, claro y sin fricción (pocos campos, botones grandes, mensajes amables).
- **Persona que vuelve a Nido** en el mismo dispositivo: espera que la app la reconozca
  y le muestre su perfil sin volver a iniciar sesión cada vez.

## 3. Contexto del problema

Hoy Nido guarda los datos del formulario de leads sueltos en el navegador, sin noción de
"quién es esta persona". No hay forma de que alguien **entre a lo suyo** de manera
identificada ni de que edite sus datos dentro de un espacio propio y reconocible.

Tener una cuenta —aunque sea local— da dos cosas: (1) una sensación de pertenencia
("este es mi Nido, con los datos de mi bebé") que acompaña el tono cercano del producto,
y (2) la base para que más adelante la experiencia se personalice de verdad. Sin esto,
cada visita se siente anónima y desconectada de la anterior.

## 4. Alcance v1

**Entra:**

- Crear cuenta (signup) con: **correo**, **contraseña**, **nombre de la persona**,
  **nombre del bebé** y **fecha de nacimiento del bebé**.
- Iniciar sesión (login) con **correo + contraseña**.
- **Sesión recordada** en el navegador: al volver, el usuario sigue dentro hasta que
  cierra sesión.
- **Cerrar sesión** (logout).
- **Página/vista de perfil** para ver y **editar** el nombre de la persona, el nombre del
  bebé y la fecha de nacimiento. El correo se muestra pero no se edita en v1.
- Signup, login y perfil se presentan como **modal/overlay sobre `index.html`** (sin
  páginas nuevas ni recargas).
- La contraseña se guarda **hasheada** (no en texto plano).
- **Aviso visible de "demo local"**: se indica que no usen una contraseña real.
- La cabecera refleja el estado: muestra "Iniciar sesión / Crear cuenta" cuando no hay
  sesión, y un acceso al perfil + "Cerrar sesión" cuando sí la hay.

**No entra (todavía):**

- **Ligar el progreso de los 30 días a la cuenta.** El seguimiento de días leídos sigue
  guardándose por navegador como hoy; no se mueve por usuario en esta versión.
- **Recuperación de contraseña** ("olvidé mi contraseña"), cambio de contraseña y cambio
  de correo.
- **Backend, verificación por correo o sincronización entre dispositivos.** Todo es local
  a ese navegador.
- **Fusionar** el sistema de cuentas con el formulario de captura de leads. Conviven como
  cosas separadas; el formulario de leads sigue funcionando igual que hoy.
- Roles, permisos o cuentas compartidas (p. ej. papá y mamá en la misma cuenta).
- Seguridad real: esto es una demo, no un sistema de autenticación de producción.

## 5. Comportamiento esperado

### Punto de entrada

- En la cabecera aparece un acceso **"Iniciar sesión"** (y desde ahí se puede pasar a
  "Crear cuenta"). Al tocarlo se abre un **modal** superpuesto a la página, sin salir de
  `index.html`.
- El modal muestra, de forma discreta pero visible, el aviso de que **Nido es una demo y
  no se deben usar contraseñas reales**.

### Crear cuenta (signup)

1. El usuario elige "Crear cuenta" en el modal.
2. Completa: correo, contraseña, su nombre, nombre del bebé y fecha de nacimiento del bebé.
3. Al enviar:
   - Se validan los campos (ver errores más abajo).
   - Si el correo **ya tiene una cuenta** en este navegador, se le avisa y se le invita a
     iniciar sesión en su lugar.
   - Si todo está bien, se **crea la cuenta**, se **inicia sesión automáticamente** y el
     modal pasa a mostrar el **perfil** con un saludo cálido (p. ej. "¡Bienvenida,
     [nombre]!").

### Iniciar sesión (login)

1. El usuario elige "Iniciar sesión".
2. Escribe correo + contraseña y envía.
3. Si coinciden con una cuenta existente, **entra** y ve su perfil.
4. Si no coinciden (correo inexistente o contraseña incorrecta), se muestra un mensaje
   amable y **genérico** ("Correo o contraseña incorrectos") sin decir cuál de los dos
   falló, y lo escrito no se pierde.

### Sesión recordada

- Tras crear cuenta o iniciar sesión, la sesión queda **guardada en el navegador**.
- Al recargar o volver más tarde en el mismo navegador, Nido **reconoce** al usuario: la
  cabecera muestra su acceso al perfil y "Cerrar sesión", sin pedir credenciales otra vez.

### Perfil (ver y editar)

- Estando dentro, el usuario abre su **perfil** desde la cabecera.
- Ve su **correo** (solo lectura) y puede **editar**: su nombre, el nombre del bebé y la
  fecha de nacimiento.
- Al guardar cambios válidos, se **persisten** y se confirma con un aviso breve (toast)
  del tipo "Datos actualizados 💛". Los cambios siguen ahí al volver.
- Desde el perfil puede **cerrar sesión**: vuelve al estado anónimo (cabecera con
  "Iniciar sesión") y el modal se cierra.

### Cerrar el modal

- El modal se puede cerrar con la **X**, tocando fuera (overlay) o con la tecla **Escape**,
  igual que el modal de día que ya existe. Cerrarlo **no** cierra la sesión.

### Estado inicial (primera vez)

- Un usuario que nunca ha creado cuenta ve en la cabecera "Iniciar sesión". El recorrido,
  las categorías y el formulario de leads siguen visibles y usables **sin** necesidad de
  cuenta: tener cuenta es opcional y no bloquea el resto de la landing.

## 6. Posibles errores y mitigaciones

| Riesgo | Mitigación (lo que percibe el usuario) |
| --- | --- |
| Correo con formato inválido | Mensaje claro junto al campo ("Escribe un correo válido"); no se envía y no se pierde lo escrito. |
| Contraseña vacía o muy corta | Se pide una contraseña mínima (p. ej. 6+ caracteres) con mensaje junto al campo. |
| Campos de nombre/bebé/fecha vacíos en signup | Cada campo faltante muestra su propio mensaje amable; el formulario no avanza hasta completarlos. |
| Fecha de nacimiento en el futuro o inválida | Mensaje junto al campo ("La fecha no puede estar en el futuro"); no se guarda. |
| Correo ya registrado al crear cuenta | Aviso claro ("Ya existe una cuenta con este correo") con invitación a iniciar sesión; no se sobrescribe la cuenta existente. |
| Credenciales incorrectas al iniciar sesión | Mensaje genérico ("Correo o contraseña incorrectos"), sin revelar cuál falló; lo escrito se conserva. |
| `localStorage` bloqueado o lleno (modo privado, cuota) | La app no se rompe: se avisa que no se pudieron guardar los datos e invita a intentar de nuevo o revisar la configuración del navegador. |
| El usuario cree que es un login "seguro" real | Aviso visible de demo local y recomendación de **no usar contraseñas reales**; nunca se guarda la contraseña en texto plano. |
| Sesión "colgada" con datos corruptos en el navegador | Si el dato de sesión o cuentas está dañado/inservible, se trata como "sin sesión" y se vuelve al estado anónimo sin errores visibles. |
| Perder los cambios del perfil por cerrar sin guardar | Editar y guardar es una acción explícita; cerrar el modal no altera lo ya guardado. |

---

### Notas de decisiones ya cerradas (contexto, no parte del comportamiento)

- Sistema de cuentas **separado** del formulario de leads (conviven).
- Identificador de acceso: **correo** (no un username aparte).
- Contraseña **hasheada con Web Crypto (SHA-256 + salt)**, nativo del navegador, sin
  librerías.
- UI de auth como **modal** sobre `index.html`, reutilizando el patrón de modal/toast ya
  existente.
- Progreso de los 30 días **fuera de alcance** de esta versión.
