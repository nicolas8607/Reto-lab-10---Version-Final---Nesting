# Plan de implementación — Migración a Supabase

_Fecha: 2026-07-11_

## 1. Objetivo

Dejar Nido conectado a Supabase: los leads del formulario se guardan en una tabla real y
consultable por el equipo, las cuentas usan Supabase Auth nativo (retirando el hasheo
casero), y el progreso de días leídos se liga a la cuenta para seguir al usuario entre
dispositivos. Todo sin frameworks ni build tools, con seguridad por RLS.

## 2. Contexto del problema

Hoy leads, cuentas y progreso viven solo en el `localStorage` de cada navegador: el equipo
no recibe ningún lead (el objetivo de negocio se pierde), las cuentas son una demo local no
recuperable, y el progreso no acompaña al usuario. Migrar a Supabase resuelve las tres cosas
y convierte la maqueta en un producto que funciona. El detalle de comportamiento está en la
spec; este plan solo traduce eso a tareas.

## 3. Spec de referencia

- Spec: [docs/specs/2026-07-11-migracion-supabase.md](../specs/2026-07-11-migracion-supabase.md)
- **La spec manda.** Ante cualquier duda de comportamiento (qué ve o espera el usuario), la
  fuente de verdad es la spec. Este plan cubre toda la spec v1.
- Decisión cerrada en el approval gate: al iniciar sesión, el progreso local del invitado se
  **suma** al de la cuenta.

## 4. Tareas a implementar

### Fase A — Base de datos y credenciales (fuera del código, en Supabase)

- [ ] **A1. Ejecutar el esquema SQL en Supabase.**
  - **Qué hacer:** en el proyecto de Supabase → **SQL Editor** → New query → pegar el SQL de
    la sección "Anexo: SQL" (más abajo) → Run. Crea las tablas `leads`, `perfiles`, `progreso`
    y sus políticas RLS.
  - **Dónde:** panel de Supabase. El SQL también queda versionado en `supabase/schema.sql`.
  - **Detalle relevante:** `leads` permite INSERT a cualquiera pero **no** SELECT desde el
    cliente; `perfiles` y `progreso` solo son accesibles por su propio dueño (`auth.uid()`).
  - **Listo cuando:** las tres tablas aparecen en Table Editor con RLS activado (candado) y
    las políticas listadas.

- [ ] **A2. Confirmar la configuración de Auth (acceso inmediato).**
  - **Qué hacer:** en Supabase → **Authentication → Providers/Settings**, verificar que
    "Confirm email" esté **desactivado** para que el registro dé acceso inmediato (v1).
  - **Listo cuando:** un signup de prueba deja sesión iniciada sin pedir confirmación.

- [ ] **A3. Obtener las credenciales públicas.**
  - **Qué hacer:** Supabase → **Settings → API** → copiar **Project URL** y **anon public key**.
  - **Detalle:** son claves públicas, seguras de exponer en el navegador; la protección la dan
    las políticas RLS de A1.
  - **Listo cuando:** tenemos ambos valores para pegarlos en la tarea B1.

### Fase B — Conexión del cliente

- [ ] **B1. Cargar supabase-js y crear el cliente compartido.**
  - **Qué hacer:** añadir el script UMD de supabase-js por CDN y un módulo pequeño que cree un
    único cliente reutilizable por el resto del JS.
  - **Dónde:** `index.html` (dos `<script>` nuevos, **antes** de `app.js` y `auth.js`) y un
    archivo nuevo `js/supabase-client.js` que haga
    `window.NIDO_SB = supabase.createClient(URL, ANON_KEY)` con las constantes de A3.
  - **Detalle relevante:** mantener el patrón de scripts clásicos (no módulos ES) usando el
    build UMD `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2`, que expone
    `window.supabase.createClient`. Configurar el cliente con `persistSession: true` para que
    la sesión se recuerde entre visitas. Si faltan las constantes, degradar con gracia (avisar
    en consola y no romper la landing).
  - **Listo cuando:** en la consola del navegador `window.NIDO_SB` es un objeto cliente válido.

### Fase C — Cuentas con Supabase Auth (reescritura de `js/auth.js`)

- [ ] **C1. Reescribir signup/login/logout sobre Supabase Auth.**
  - **Qué hacer:** reemplazar el sistema SHA-256/`localStorage` por llamadas a
    `NIDO_SB.auth.signUp`, `signInWithPassword` y `signOut`. En signup, pasar nombre/bebé/fecha
    como metadata y, con la sesión ya activa (acceso inmediato), hacer `upsert` del perfil en la
    tabla `perfiles`.
  - **Dónde:** `js/auth.js` (reescritura), conservando todo el cableado del modal `#modal-auth`,
    validaciones de campo y textos cálidos actuales.
  - **Detalle relevante (de la spec §5.2–5.4):** signup con acceso inmediato → sesión al
    instante y vista de perfil; login con error **genérico** ("Correo o contraseña
    incorrectos") sin revelar cuál falló; correo repetido → "Ya existe una cuenta con este
    correo. Inicia sesión."; conservar lo escrito ante error. Retirar el aviso de "demo local".
    Quitar el hasheo casero y las claves `nido:cuentas`/`nido:sesion`.
  - **Listo cuando:** se puede crear cuenta, cerrar y reabrir la página con sesión recordada,
    cerrar sesión, y volver a entrar con las mismas credenciales.

- [ ] **C2. Perfil: cargar y editar desde `perfiles`.**
  - **Qué hacer:** al abrir el perfil, leer el registro de `perfiles` del usuario y precargar
    nombre/bebé/fecha; el correo (desde `auth.user`) en solo lectura. Guardar cambios con
    `upsert` y confirmar con toast.
  - **Dónde:** `js/auth.js`.
  - **Detalle relevante (spec §5.4):** validar nombre/bebé/fecha (fecha no futura) antes de
    guardar; "Datos actualizados" al éxito; cerrar el modal no cierra sesión.
  - **Listo cuando:** editar el perfil persiste tras recargar y desde otro navegador con la
    misma cuenta.

- [ ] **C3. Reflejar el estado de sesión y avisar al resto de la app.**
  - **Qué hacer:** pintar la cabecera según sesión (igual que hoy: "Hola, [nombre]" / "Iniciar
    sesión") usando `NIDO_SB.auth.getSession()` y suscribirse a `onAuthStateChange`. En cada
    cambio de sesión, **emitir un evento** (p. ej. `document.dispatchEvent(new CustomEvent('nido:auth', {detail:{user}}))`)
    para que `app.js` sincronice el progreso.
  - **Dónde:** `js/auth.js`.
  - **Detalle relevante:** mantener `auth.js` y `app.js` desacoplados vía ese evento; no que uno
    llame funciones internas del otro.
  - **Listo cuando:** iniciar o cerrar sesión actualiza la cabecera y dispara el evento
    (visible en un `addEventListener` de prueba).

### Fase D — Leads y progreso en la nube (`js/app.js`)

- [ ] **D1. Guardar el lead en Supabase con respaldo local.**
  - **Qué hacer:** en el submit del formulario de registro, insertar en la tabla `leads`
    (papá, mamá, correo, bebé, nacimiento). Reemplaza el `FORMSPREE_ENDPOINT`.
  - **Dónde:** `js/app.js` (función de envío del lead).
  - **Detalle relevante (spec §5.1 y errores):** best-effort — si el insert falla (red/servicio),
    **guardar el lead en `localStorage` igual** y mostrar el mismo mensaje de bienvenida con el
    cálculo del día del bebé; nunca bloquear al usuario. Mantener validaciones y estado
    "Guardando…".
  - **Listo cuando:** un envío exitoso aparece como fila nueva en la tabla `leads` de Supabase;
    con la red caída, el usuario aún ve su bienvenida y el lead queda local.

- [ ] **D2. Ligar el progreso a la cuenta (sync + merge).**
  - **Qué hacer:** cuando hay sesión, leer el progreso desde la tabla `progreso` y usarlo para
    pintar; al marcar/desmarcar un día, actualizar de forma **optimista** en la UI y hacer
    `upsert` del array `dias` en Supabase. Sin sesión, comportarse como hoy (localStorage).
  - **Dónde:** `js/app.js` (funciones `getProgreso`/`setProgreso`/`toggleLeido`/`pintarDias`) y
    un listener del evento `nido:auth` de C3.
  - **Detalle relevante (spec §5.5):** al iniciar sesión, **fusionar** (unión sin duplicados) el
    progreso local con el de la cuenta y guardar el resultado; respuesta optimista ante fallo de
    red con reintento/guardado local; la barra y los checks siempre reflejan el progreso vigente.
  - **Listo cuando:** marco días como invitado, inicio sesión y esos días siguen marcados +
    aparecen en otro dispositivo con la misma cuenta; marcar con sesión persiste tras recargar.

### Fase E — Cierre

- [ ] **E1. Ajustar copys que ya no aplican.**
  - **Qué hacer:** quitar/《actualizar》 el aviso de "demo local" del modal de cuentas (ahora es
    autenticación real) y cualquier texto que asuma solo-local.
  - **Dónde:** `index.html`, `js/auth.js`.
  - **Listo cuando:** no queda copy que diga que las cuentas son una demo local.

- [ ] **E2. Verificar con `verify-after-changes`.**
  - **Qué hacer:** levantar el servidor estático, probar los 5 casos clave (lead nuevo →
    aparece en Supabase; signup acceso inmediato; login ok/errado genérico; editar perfil
    persiste; progreso invitado→cuenta se fusiona y persiste entre navegadores) y comparar con
    spec y plan.
  - **Listo cuando:** los casos pasan o se corrige lo que falle antes de dar por terminado.

---

## Anexo: SQL para Supabase (tarea A1)

> Guardar también en `supabase/schema.sql`. Pegar completo en Supabase → SQL Editor → Run.

```sql
-- ============================================================
-- Nido — esquema Supabase: leads, perfiles, progreso + RLS
-- ============================================================

-- 1) LEADS ----------------------------------------------------
create table if not exists public.leads (
  id            uuid primary key default gen_random_uuid(),
  papa          text,
  mama          text,
  email         text not null,
  bebe          text,
  nacimiento    date,
  registrado_en timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Cualquier visitante (anon) puede crear un lead...
create policy "leads_insert_todos"
  on public.leads for insert
  to anon, authenticated
  with check (true);

-- ...y NADIE puede leerlos desde el cliente: al no crear policy de
-- SELECT, las lecturas quedan bloqueadas. Los leads se revisan desde
-- el panel de Supabase (service_role), no desde el navegador.

-- 2) PERFILES -------------------------------------------------
create table if not exists public.perfiles (
  id             uuid primary key references auth.users(id) on delete cascade,
  nombre         text,
  bebe           text,
  nacimiento     date,
  actualizado_en timestamptz not null default now()
);

alter table public.perfiles enable row level security;

create policy "perfiles_select_propio"
  on public.perfiles for select to authenticated
  using (auth.uid() = id);

create policy "perfiles_insert_propio"
  on public.perfiles for insert to authenticated
  with check (auth.uid() = id);

create policy "perfiles_update_propio"
  on public.perfiles for update to authenticated
  using (auth.uid() = id) with check (auth.uid() = id);

-- 3) PROGRESO -------------------------------------------------
create table if not exists public.progreso (
  user_id        uuid primary key references auth.users(id) on delete cascade,
  dias           int[] not null default '{}',
  actualizado_en timestamptz not null default now()
);

alter table public.progreso enable row level security;

create policy "progreso_select_propio"
  on public.progreso for select to authenticated
  using (auth.uid() = user_id);

create policy "progreso_insert_propio"
  on public.progreso for insert to authenticated
  with check (auth.uid() = user_id);

create policy "progreso_update_propio"
  on public.progreso for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

---

### Notas / huecos detectados al planear

- **No hay contradicciones con la spec.** El único punto que la spec dejó abierto (fusión de
  progreso invitado→cuenta) quedó cerrado como "sumar/unir" en el approval gate y así está en D2.
- **Credenciales:** el plan no puede completar B1 sin la Project URL y anon key (tarea A3). Es lo
  único que necesito de ti para arrancar el código.
