# Migración a Supabase: leads, cuentas y progreso en la nube

_Fecha: 2026-07-11_

## 1. Overview

Hoy Nido guarda todo en el navegador de cada persona (`localStorage`): los datos del
formulario de registro (leads), las cuentas de usuario con contraseña, y el progreso de
días leídos. Eso significa que la información no sale del dispositivo: el equipo de Nido
no puede ver los leads que capta, y un papá que abre la página en el celular y luego en
el computador aparece como si nunca hubiera entrado.

Esta migración mueve ese almacenamiento a **Supabase**, una base de datos real en la
nube. Con esto: (1) los leads quedan guardados de forma centralizada y consultable por el
equipo —que es el objetivo de negocio del producto—, (2) las cuentas pasan a un sistema de
autenticación de verdad (Supabase Auth) en vez del hasheo casero actual, y (3) el progreso
de cada usuario lo sigue a donde entre, siempre que inicie sesión. Para quien no tiene
cuenta, la experiencia sigue siendo la misma de siempre, sin fricción.

## 2. Usuarios objetivo

- **Papá o mamá primerizo (usuario final).** Cansado, con poco tiempo, algo ansioso, casi
  siempre en el celular. No le importa la tecnología detrás: quiere dejar sus datos rápido,
  entender qué esperar del día de su bebé, y —si se anima— tener una cuenta para no perder
  su avance. Para él, esta migración debe ser **invisible**: nada debería sentirse más lento
  ni más complicado que antes.
- **Equipo de Nido (usuario interno, indirecto).** Nicolás y quien lleve el producto.
  Necesita que los leads que entran queden **realmente guardados en un lugar que puedan
  revisar** (el panel de Supabase), no atrapados en el navegador de cada visitante. Es la
  razón de negocio de todo el cambio.

## 3. Contexto del problema

El producto existe para **captar leads**: que padres primerizos dejen sus datos. Hoy, cuando
alguien llena el formulario, esos datos se guardan solo en su propio navegador y **nadie del
equipo los recibe**. En la práctica, el producto no está cumpliendo su objetivo principal:
los leads se pierden.

Además, las cuentas actuales son una demo: la contraseña se hashea con Web Crypto y se guarda
en el mismo navegador, así que una cuenta creada en un dispositivo no existe en ningún otro,
no hay forma de recuperar la contraseña, y el sistema avisa explícitamente que es "demo local".
Y el progreso de días leídos, aunque el usuario tenga cuenta, tampoco lo acompaña entre
dispositivos.

Migrar a Supabase resuelve las tres cosas de una: leads que el equipo sí recibe, cuentas
reales y seguras, y progreso que persiste de verdad. Es el paso natural para que Nido deje
de ser una maqueta y empiece a funcionar como producto.

## 4. Alcance v1

**Entra:**

- Guardar cada lead del formulario de registro en una tabla `leads` de Supabase (papá, mamá,
  correo, bebé, fecha de nacimiento, fecha de registro). Sin contraseña: la captura de lead
  sigue con la mínima fricción de hoy.
- Cuentas de usuario con **Supabase Auth nativo** (correo + contraseña): registro, inicio de
  sesión, sesión recordada entre visitas y cierre de sesión. La contraseña la maneja Supabase
  del lado del servidor; se retira el hasheo casero SHA-256.
- **Acceso inmediato al registrarse:** el usuario entra de una vez, sin tener que confirmar el
  correo.
- Perfil del usuario (nombre, bebé, fecha de nacimiento) guardado en Supabase y editable, con
  el correo como solo lectura.
- **Progreso ligado a la cuenta:** los días marcados como leídos por un usuario con sesión se
  guardan en Supabase y lo acompañan en cualquier dispositivo donde inicie sesión.
- Seguridad con políticas **RLS (Row Level Security)**: cualquiera puede crear un lead, pero
  cada usuario solo puede ver y modificar su propio perfil y su propio progreso.
- Para el equipo: los datos quedan visibles en el panel de Supabase (no se construye un panel
  propio en esta v1).

**No entra (todavía):**

- Confirmación de correo obligatoria y recuperación/cambio de contraseña (Supabase los deja
  listos para activar después; no se cablean en la UI en la v1).
- Cambiar el correo de una cuenta ya creada.
- Panel de administración propio dentro de Nido para ver o exportar leads (se usa el panel de
  Supabase por ahora).
- Vincular automáticamente un lead ya enviado con una cuenta creada después con el mismo correo.
- Notificaciones por correo, analítica o consentimiento/cookies avanzado.

## 5. Comportamiento esperado

### 5.1 Dejar los datos (lead) — invitado sin cuenta

1. El usuario llena el formulario de registro (papá, mamá, correo, bebé, fecha de nacimiento)
   igual que hoy.
2. Al enviar, con los datos válidos, el botón muestra un estado de "Guardando…" y los datos se
   **guardan en Supabase**.
3. Al confirmarse el guardado, aparece el mismo mensaje de bienvenida de siempre, calculando en
   qué día del primer mes va el bebé. La experiencia visible no cambia respecto a hoy.
4. El recorrido de 30 días marca "Hoy" según la fecha de nacimiento, como ya lo hace.

### 5.2 Crear una cuenta (signup)

1. Desde "Iniciar sesión" → "Crear cuenta", el usuario ingresa correo, contraseña y sus datos
   (nombre, bebé, fecha de nacimiento).
2. Al enviar con datos válidos, Supabase crea la cuenta y, por la configuración de acceso
   inmediato, **el usuario queda con la sesión iniciada al instante**, sin pasar por el correo.
3. Se muestra su perfil con el saludo cálido de siempre y la cabecera cambia a "Hola, [nombre]".
4. La sesión queda recordada: si el usuario cierra y vuelve a abrir la página, **sigue dentro**.

### 5.3 Iniciar sesión (login)

1. El usuario ingresa correo y contraseña.
2. Si las credenciales son correctas, entra y ve su perfil; la cabecera refleja su sesión.
3. Si son incorrectas, ve un mensaje **genérico** ("Correo o contraseña incorrectos"), sin
   revelar cuál de los dos falló, y no se pierde lo que escribió en el correo.

### 5.4 Perfil y cierre de sesión

1. Con sesión activa, el usuario abre su perfil y ve su correo (solo lectura) y sus datos
   editables (nombre, bebé, fecha de nacimiento).
2. Al guardar cambios válidos, se actualizan en Supabase y ve una confirmación ("Datos
   actualizados").
3. "Cerrar sesión" termina la sesión; la cabecera vuelve a mostrar "Iniciar sesión". Cerrar el
   modal (X, overlay o Escape) **no** cierra la sesión.

### 5.5 Progreso ligado a la cuenta

1. **Invitado (sin sesión):** marcar un día como leído funciona como hoy, guardado localmente en
   el navegador. La barra de avance y el check en la tarjeta responden igual.
2. **Con sesión iniciada:** al marcar/desmarcar un día, el cambio se guarda en Supabase asociado
   a su cuenta. Al iniciar sesión en otro dispositivo, **su progreso aparece ahí**.
3. Al iniciar sesión por primera vez en un dispositivo donde el usuario ya había marcado días
   como invitado, ese progreso local se **suma** al de su cuenta (no se pierde lo ya marcado).
4. La barra de avance y los checks siempre reflejan el progreso vigente del usuario.

### 5.6 Estado inicial / primera vez

- Un visitante nuevo, sin lead ni cuenta, ve la landing completa y puede navegar el recorrido y
  marcar días sin necesidad de registrarse (progreso local).
- La página funciona aunque el usuario nunca cree una cuenta: las cuentas son opcionales y
  potencian la experiencia, no son un muro de entrada.

## 6. Posibles errores y mitigaciones

| Riesgo | Mitigación (lo que percibe el usuario) |
| --- | --- |
| El servicio de Supabase no responde o no hay internet al enviar un lead | El envío se reintenta como best-effort; si falla, el lead **se guarda localmente igual** y el usuario ve su mensaje de bienvenida sin bloquearse. Los datos no se pierden y se puede reintentar el envío. |
| Falla la red al marcar un día como leído (con sesión) | El check se muestra de inmediato (respuesta optimista) y el cambio se sincroniza; si la sincronización falla, el progreso local queda guardado y se reintenta luego. El usuario nunca ve la app "congelada". |
| Correo ya registrado al crear cuenta | Mensaje claro: "Ya existe una cuenta con este correo. Inicia sesión.", sin perder lo que escribió. |
| Credenciales incorrectas en login | Mensaje genérico ("Correo o contraseña incorrectos"), sin revelar cuál falló, por seguridad. |
| Contraseña muy corta o correo con formato inválido | Validación junto al campo con mensaje cálido antes de enviar; no se pierde lo escrito. |
| Fecha de nacimiento en el futuro | Mensaje claro junto al campo ("La fecha no puede estar en el futuro"). |
| Las claves de Supabase (URL y anon key) quedan visibles en el navegador | Es esperado y seguro: son claves públicas. La protección real la dan las **políticas RLS**, que impiden que alguien lea leads ajenos o toque el perfil/progreso de otro usuario. |
| Un usuario intenta ver o editar datos que no son suyos | Las políticas RLS lo impiden a nivel de base de datos: cada quien solo accede a su propio perfil y progreso; los leads no son legibles públicamente. |
| El navegador está en modo privado o bloquea almacenamiento | La sesión de Supabase y el respaldo local pueden no persistir; el usuario puede seguir usando la página en esa visita, y se le informa con un aviso suave si algo no se pudo guardar. |
| El usuario abre la página como archivo local (`file://`) | Debe abrirse por http(s) para que Auth y las llamadas de red funcionen; se mantiene el aviso correspondiente. |

---

### Decisiones ya cerradas (contexto)

- **Motor de auth:** Supabase Auth nativo (retira el SHA-256 casero de `js/auth.js`).
- **Confirmación de correo:** desactivada en la v1 (acceso inmediato).
- **Progreso:** ligado a la cuenta en Supabase.
- **Leads vs. cuentas:** sistemas separados; el lead sigue sin contraseña.

### Pendiente por confirmar contigo

- **Fusión de progreso invitado → cuenta (punto 5.5.3):** propongo que al iniciar sesión se
  **sume** el progreso local al de la cuenta. Si prefieres que la cuenta mande y se ignore lo
  local, dímelo y lo ajusto.
- **Credenciales de Supabase:** necesitaré la **Project URL** y la **anon key** (Settings → API)
  al momento de implementar. No cambian la spec.
