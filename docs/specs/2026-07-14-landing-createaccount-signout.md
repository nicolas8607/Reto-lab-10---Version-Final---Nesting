# Dos páginas: landing pública y recorrido privado

_Fecha: 2026-07-14_

## 1. Overview

Hoy Nesting vive entero en una sola página: la explicación del producto, las categorías, los
30 días del recorrido y el formulario de registro conviven en el mismo scroll, y todo se puede
ver sin cuenta. Eso diluye dos cosas: el mensaje de la landing (que debería convencer) y el
valor de registrarse (que debería sentirse como abrir una puerta).

Esta funcionalidad separa la experiencia en **dos páginas con propósitos distintos**:

- **La landing (pública).** Explica qué es Nesting, qué temas cubre y por qué ayuda. Muestra un
  vistazo del contenido, pero no lo entrega. Su único objetivo es que la persona **cree su
  cuenta** — o entre, si ya la tiene.
- **Mi recorrido (privada).** Es lo que la persona recibe a cambio: los 30 días completos, su
  progreso y los datos de su bebé. Solo existe si hay sesión iniciada.

Crear la cuenta o iniciar sesión te **lleva** a la página privada. Cerrar sesión te **devuelve**
a la landing, limpia y como la ve alguien que llega por primera vez.

## 2. Usuarios objetivo

**El visitante que aún no tiene cuenta.** Un papá o una mamá primerizos que acaban de conocer
Nesting (por un link, una recomendación, una búsqueda). Probablemente están cansados y con poco
tiempo, quizá con el bebé recién llegado o a punto de llegar. Llegan con una pregunta simple:
_"¿esto me sirve o me hace perder el tiempo?"_. Necesitan entender la propuesta en segundos y
ver que el registro es corto y sin trampa.

**El usuario con cuenta.** Ya se registró, probablemente hace días. Vuelve buscando **una sola
cosa**: qué toca hoy con su bebé. No quiere volver a leer la explicación del producto ni pasar
por un formulario: quiere entrar y estar dentro de su recorrido.

Ambos son hispanohablantes y lo más probable es que estén en el teléfono, con una mano ocupada.

## 3. Contexto del problema

Con todo en la misma página pasan tres cosas que juegan en contra:

1. **El registro no tiene por qué ocurrir.** Los 30 días están abiertos: el visitante puede leer
   todo el contenido, marcar días como leídos y no dejar jamás sus datos. El objetivo del negocio
   —captar leads— depende de la buena voluntad de la persona, no del diseño del flujo.
2. **El usuario que vuelve tiene que trabajar.** Aterriza en el hero, ve otra vez la explicación,
   pasa junto a un formulario de registro que ya no le aplica y tiene que hacer scroll hasta el
   recorrido. Todos los días. Su casa y la vitrina son el mismo lugar.
3. **La landing no puede prometer nada.** Es difícil vender "esto te va a acompañar cada día"
   cuando el contenido ya está ahí, servido, sin haber pedido nada.

Separar las dos páginas resuelve las tres: el contenido pasa a ser el premio del registro, el que
vuelve entra directo a lo suyo, y la landing recupera su trabajo real, que es convencer.

## 4. Alcance v1

### Entra

- Una **landing pública** con: hero, categorías, un **vistazo** del recorrido (no el recorrido
  completo), el formulario de creación de cuenta y el footer.
- Una **página privada "Mi recorrido"** con: saludo y datos de la cuenta (nombre del papá/mamá,
  bebé, en qué día del primer mes va), la barra de progreso, los 30 días completos con su modal,
  y el acceso a perfil y a cerrar sesión.
- **Redirección al entrar:** al crear la cuenta o al iniciar sesión, la persona va a la página
  privada. Son dos URLs distintas, así que el cambio se ve en la barra del navegador y funciona
  el botón "atrás".
- **Puerta cerrada:** si alguien abre la página privada sin sesión, se le devuelve a la landing.
- **Puerta de salida:** si alguien con sesión abierta llega a la landing, se le ofrece volver a
  su recorrido (no se le expulsa; ver comportamiento).
- **Cierre de sesión limpio:** vuelve a la landing y borra del navegador el lead guardado
  (`nido:lead`), el progreso local (`nido:progreso`) y la sesión de Supabase. La landing queda
  como recién visitada: formulario vacío, sin estado de bienvenida, sin días marcados.
- El **login sigue siendo un modal** en la landing (solo la vista de login: el perfil se muda a
  la página privada).
- El progreso se sigue guardando en `localStorage` **y** en Supabase (patrón optimista del
  proyecto), y la fusión al iniciar sesión se conserva como red de seguridad.

### No entra (todavía)

- Recuperación y cambio de contraseña, y confirmación de correo. Siguen sin cablearse.
- Una página de login propia (`login.html`). El login se queda en el modal.
- Cambiar el contenido de los 30 días, las categorías o el esquema de Supabase.
- Cambiar los campos del formulario de registro.
- Cualquier navegación dentro de la página privada más allá del recorrido (no hay "secciones").
- Borrar la cuenta o los datos en la nube desde la UI. Cerrar sesión **no** borra nada del
  servidor: solo limpia este navegador.

## 5. Comportamiento esperado

### 5.1 Llego por primera vez (sin cuenta)

Aterrizo en la landing.

1. Veo el hero: qué es Nesting y para quién. El botón principal me invita a empezar.
2. Bajo y veo las **7 categorías**: sueño, alimentación, llanto, cuidados, salud, vínculo,
   bienestar de los padres. Entiendo el alcance de lo que me van a contar.
3. Bajo más y veo un **vistazo del recorrido**: una muestra del contenido real (por ejemplo, el
   Día 1) presentada como lo que me espera adentro, junto con la promesa de que hay 30 días así.
   Puedo leer la muestra, pero **no puedo abrir los 30 días ni marcar nada como leído**: cualquier
   intento me lleva al formulario. El mensaje es explícito y amable, no una pared: _"los 30 días
   te esperan dentro de tu cuenta"_.
4. Llego al **formulario**: nombre del papá y/o de la mamá, correo, contraseña, nombre del bebé y
   su fecha de nacimiento. Los mismos campos de hoy.
5. Envío. Si todo va bien, **la cuenta se crea, mis datos quedan guardados como lead y paso
   automáticamente a mi recorrido**. No hay un paso intermedio de "¡Listo!" con un botón que
   tengo que pulsar: el registro me deja dentro.

En cualquier momento, desde la cabecera, puedo pulsar **"Iniciar sesión"** si resulta que ya tenía
cuenta.

### 5.2 Ya tengo cuenta y vuelvo

- **Si la sesión sigue viva** (Supabase la recuerda), al abrir Nesting entro directo a **mi
  recorrido**. No paso por la landing.
- **Si la sesión expiró o cerré sesión**, aterrizo en la landing. Pulso "Iniciar sesión" en la
  cabecera y se abre el modal: correo y contraseña. Al entrar bien, **el modal se cierra y paso a
  mi recorrido**.
  - Si me equivoco, el mensaje es genérico a propósito —"Correo o contraseña incorrectos"— y no
    pierdo lo que escribí.
- **Si tengo sesión abierta y aun así llego a la landing** (por un link viejo, por el botón atrás,
  porque escribí la dirección), no se me expulsa: veo la landing con normalidad, pero la cabecera
  me reconoce y me ofrece **"Ir a mi recorrido"** en lugar de "Iniciar sesión". El formulario de
  registro no me molesta: en su lugar veo que ya tengo cuenta y el mismo acceso a mi recorrido.

### 5.3 Estoy dentro: mi recorrido

Es la página privada. De arriba abajo:

1. **Mi cabecera.** Un saludo con mi nombre ("¡Hola, Andrés!"), y junto a él lo que importa hoy:
   el nombre de mi bebé y **en qué día del primer mes va**, calculado desde su fecha de
   nacimiento. Un vistazo y ya sé dónde estoy.
   - Si mi bebé **aún no ha nacido** o la fecha es de hoy, se me saluda igual y se me sitúa en el
     Día 1.
   - Si ya pasó del **día 30**, no se me deja fuera: se me felicita por el mes cumplido y el
     recorrido queda disponible completo para releer lo que quiera.
2. **Mi progreso.** La barra con "X de 30 días leídos". Si acabo de crear la cuenta, empieza en 0
   y el texto acompaña sin regañar.
3. **Los 30 días.** El grid completo. El día que me toca hoy viene marcado como **"Hoy"**. Toco
   cualquiera y se abre su modal: título, retos etiquetados por categoría, consejo de cierre, y el
   botón de marcarlo como leído.
4. **Marcar un día como leído** actualiza la tarjeta y la barra al instante. Se guarda en mi
   cuenta y en este navegador; si estoy en otro dispositivo, lo veo igual.
5. **Mis datos.** Desde la cabecera abro **mi perfil**: correo (solo lectura), mi nombre, el
   nombre del bebé y su fecha de nacimiento, editables. Si cambio la fecha de nacimiento, el día
   "Hoy" y el saludo se recalculan.
6. **Cerrar sesión** está en el perfil (y también a mano en la cabecera).

### 5.4 Cierro sesión

1. Pulso "Cerrar sesión".
2. Vuelvo **a la landing**, a la vista pública de siempre.
3. Este navegador **queda limpio**:
   - El formulario de "Empezar gratis" está **vacío**, sin mis datos precargados.
   - **No** aparece el estado de bienvenida ("¡Listo!", el día de mi bebé): la landing no me
     recuerda.
   - El vistazo del recorrido **no muestra días marcados** como leídos.
   - La sesión de Supabase queda cerrada: si vuelvo a abrir la página, no entro solo.
4. **Nada de esto borra mi cuenta.** Mi progreso y mis datos siguen a salvo en la nube: cuando
   vuelva a iniciar sesión, encuentro mi recorrido tal como lo dejé.
5. Si intento volver "atrás" con el botón del navegador a mi recorrido, no lo consigo: sin sesión,
   esa página me devuelve a la landing.

## 6. Posibles errores y mitigaciones

| Riesgo | Mitigación (lo que percibe el usuario) |
| --- | --- |
| Se abre la página privada sin sesión (link directo, botón atrás, sesión expirada). | Se le devuelve a la landing sin drama y sin mensajes de error alarmantes. Si se puede, con una nota cálida: "Inicia sesión para volver a tu recorrido". |
| El contenido privado alcanza a "parpadear" antes de la redirección. | La página privada no muestra el recorrido hasta saber si hay sesión: primero un estado neutro y breve de carga; nunca se enseña contenido que luego se quita. |
| El registro falla (correo ya usado, contraseña muy corta, red caída). | **No hay redirección**: la persona se queda en el formulario, con lo que escribió intacto y el error junto al campo o bajo el botón. "Ya existe una cuenta con este correo" ofrece ir al login. |
| La red se cae justo después de crear la cuenta, al guardar el perfil o el lead. | El registro no se bloquea por eso: la cuenta ya existe, la persona entra a su recorrido, y el guardado pendiente se reintenta en segundo plano. Nunca se le deja atrapada mirando un spinner. |
| Login correcto pero la carga del perfil o del progreso falla. | Se entra igual al recorrido. Se saluda de forma genérica ("¡Hola!") y el progreso se muestra con lo que haya localmente; se sincroniza cuando vuelva la red. |
| Al cerrar sesión, la llamada a Supabase falla. | La sesión se cierra **igual** en este navegador y se limpia lo local: la persona vuelve a la landing y no se queda "medio dentro". |
| Se limpia el progreso local y el usuario cree que perdió su avance. | El progreso vive en la cuenta, no en el navegador: al volver a iniciar sesión aparece completo. La UI lo dice claro en el momento de cerrar sesión ("Tu avance queda guardado en tu cuenta"). |
| Un usuario con sesión llega a la landing y se confunde con el formulario de registro. | La landing lo reconoce: en lugar del formulario ve que ya tiene cuenta y un acceso directo a su recorrido. |
| La fecha de nacimiento es futura o inválida. | Se rechaza en el formulario con un mensaje junto al campo, antes de crear nada. |
| Alguien con el bebé de más de 30 días se siente "fuera de tiempo". | El recorrido no se le cierra: se le felicita y puede leer y marcar cualquier día. |

---

### Pendiente por decidir (no bloquea la spec)

- **Qué muestra exactamente el "vistazo" de la landing:** ¿el Día 1 completo, o tres tarjetas de
  muestra sin abrir? La spec fija el comportamiento (se ve una muestra, no se accede a los 30);
  la pieza concreta se puede afinar al maquetar.
