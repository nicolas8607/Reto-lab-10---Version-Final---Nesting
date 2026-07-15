/* =========================================================
   Nido — landing.js
   Lógica de la LANDING PÚBLICA (index.html):
     1. Categorías de los retos
     2. Vistazo al recorrido: una muestra, no el contenido completo
     3. Registro: crea la cuenta (vía window.NIDO_AUTH.crearCuenta), guarda el
        lead y LLEVA AL RECORRIDO. No hay pantalla intermedia de "¡listo!".
     4. Si ya hay sesión, esta página no es el sitio: se abre la puerta.

   Los 30 días completos viven en recorrido.html, detrás de la cuenta.
   ========================================================= */

(function () {
  'use strict';

  var CATEGORIAS = window.NIDO_CONTENT.CATEGORIAS;
  var DIAS = window.NIDO_CONTENT.DIAS;
  var TOTAL_DIAS = window.NIDO_CONTENT.TOTAL_DIAS;

  var U = window.NIDO_UTIL;
  var SB = window.NIDO_SB || null;

  // Cuántos días se enseñan como muestra antes de pedir la cuenta
  var DIAS_MUESTRA = 3;

  var form = document.getElementById('form-registro');

  // Registro en curso: crear la cuenta enciende la sesión, y el aviso de sesión
  // no debe llevarnos al recorrido todavía — antes hay que guardar el lead.
  // Quien redirige en ese caso es el propio submit, cuando ya terminó.
  var registrando = false;

  /* ------------------------------------------------------------------
     Render: categorías
     ------------------------------------------------------------------ */
  function pintarCategorias() {
    var cont = document.getElementById('categorias-grid');
    if (!cont) return;
    cont.innerHTML = '';

    Object.keys(CATEGORIAS).forEach(function (clave) {
      var cat = CATEGORIAS[clave];
      var li = document.createElement('li');
      li.className = 'categoria-card';
      li.style.setProperty('--cat-color', cat.color);
      li.innerHTML =
        '<span class="categoria-card__icono" aria-hidden="true">' + U.iconoHTML(cat.icono, 20) + '</span>' +
        '<span class="categoria-card__nombre">' + cat.nombre + '</span>';
      cont.appendChild(li);
    });
    U.renderIconos();
  }

  /* ------------------------------------------------------------------
     Render: vistazo al recorrido
     Muestra los primeros días como aperitivo. No se abren: tocarlos lleva
     al formulario. El contenido completo es el premio por registrarse.
     ------------------------------------------------------------------ */
  function pintarVistazo() {
    var cont = document.getElementById('vistazo-grid');
    if (!cont) return;
    cont.innerHTML = '';

    DIAS.slice(0, DIAS_MUESTRA).forEach(function (dato) {
      var dots = dato.retos.map(function (r) {
        var cat = CATEGORIAS[r.categoria];
        var color = cat ? cat.color : 'var(--durazno)';
        return '<span class="dia-card__cat-dot" style="--dot:' + color + '"></span>';
      }).join('');

      var li = document.createElement('li');
      li.className = 'dia-card dia-card--muestra';
      li.innerHTML =
        '<span class="dia-card__num">Día ' + dato.dia + '</span>' +
        '<span class="dia-card__titulo">' + dato.titulo + '</span>' +
        '<p class="dia-card__resumen">' + dato.resumen + '</p>' +
        '<span class="dia-card__cats">' + dots + '</span>';
      li.addEventListener('click', irAlFormulario);
      cont.appendChild(li);
    });

    // La tarjeta que cierra la muestra: una promesa, no un castigo.
    var restantes = TOTAL_DIAS - DIAS_MUESTRA;
    var bloqueada = document.createElement('li');
    bloqueada.className = 'dia-card dia-card--bloqueada';
    bloqueada.innerHTML =
      '<span class="dia-card__candado" aria-hidden="true">' + U.iconoHTML('lock', 20) + '</span>' +
      '<span class="dia-card__titulo">+' + restantes + ' días más</span>' +
      '<p class="dia-card__resumen">Te esperan dentro de tu cuenta, uno para cada día del primer mes.</p>' +
      '<span class="dia-card__badge">Crear mi cuenta</span>';
    bloqueada.addEventListener('click', irAlFormulario);
    cont.appendChild(bloqueada);

    U.renderIconos();
  }

  function irAlFormulario() {
    var sec = document.getElementById('registro');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Enfocar el primer campo sin cortar el scroll de golpe.
    setTimeout(function () {
      var primer = document.getElementById('papa');
      if (primer && !primer.closest('[hidden]')) primer.focus();
    }, 450);
  }

  /* ------------------------------------------------------------------
     Registro: validación
     ------------------------------------------------------------------ */
  function mostrarMensajeRegistro(msg) {
    var el = document.getElementById('registro-mensaje');
    if (el) el.textContent = msg || '';
  }

  function validar(datos) {
    var ok = true;
    ['papa', 'email', 'password', 'bebe', 'nacimiento'].forEach(U.limpiarError);

    // La cuenta necesita al menos un nombre (papá o mamá) para el saludo.
    if (!datos.papa && !datos.mama) {
      U.mostrarError('papa', 'Necesitamos al menos un nombre (papá o mamá).');
      ok = false;
    }
    if (!datos.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos.email)) {
      U.mostrarError('email', 'Escribe un correo válido para crear tu cuenta.');
      ok = false;
    }
    if (!datos.password || datos.password.length < 6) {
      U.mostrarError('password', 'La contraseña necesita al menos 6 caracteres.');
      ok = false;
    }
    if (!datos.bebe) {
      U.mostrarError('bebe', '¿Cómo se llama tu bebé?');
      ok = false;
    }
    if (!datos.nacimiento) {
      U.mostrarError('nacimiento', 'Necesitamos la fecha para calcular tu día.');
      ok = false;
    } else {
      var nac = new Date(datos.nacimiento + 'T00:00:00');
      var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      if (nac > hoy) {
        U.mostrarError('nacimiento', 'La fecha no puede estar en el futuro.');
        ok = false;
      }
    }
    return ok;
  }

  /* ------------------------------------------------------------------
     Lead → tabla `leads` de Supabase.
     Best-effort: si falla, el usuario NO se bloquea (su cuenta ya existe).
     ------------------------------------------------------------------ */
  function enviarLead(datos) {
    if (!SB) return Promise.resolve({ enviado: false });
    return SB.from('leads')
      .insert({
        papa: datos.papa || null,
        mama: datos.mama || null,
        email: datos.email,
        bebe: datos.bebe || null,
        nacimiento: datos.nacimiento || null,
      })
      .then(function (res) { return { enviado: !res.error }; })
      .catch(function () { return { enviado: false }; });
  }

  /* ------------------------------------------------------------------
     Registro: envío del formulario
     Termina SIEMPRE en una de dos: dentro del recorrido, o aquí mismo con
     el error a la vista y todo lo escrito intacto.
     ------------------------------------------------------------------ */
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      mostrarMensajeRegistro('');

      var datos = {
        papa: form.papa.value.trim(),
        mama: form.mama.value.trim(),
        email: form.email.value.trim(),
        password: form.password.value,
        bebe: form.bebe.value.trim(),
        nacimiento: form.nacimiento.value,
        registradoEn: new Date().toISOString(),
      };

      if (!validar(datos)) return;

      registrando = true;

      var btn = form.querySelector('button[type="submit"]');
      var textoOriginal = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Creando tu cuenta…'; }

      function fallar(mensaje) {
        registrando = false;
        if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
        mostrarMensajeRegistro(mensaje);
      }

      if (!window.NIDO_AUTH || typeof window.NIDO_AUTH.crearCuenta !== 'function') {
        fallar('No pudimos crear tu cuenta ahora. Inténtalo de nuevo en un momento.');
        return;
      }

      // El nombre de la cuenta/perfil: el primero disponible (papá o mamá).
      var nombre = datos.papa || datos.mama;

      window.NIDO_AUTH.crearCuenta({
        email: datos.email,
        password: datos.password,
        nombre: nombre,
        bebe: datos.bebe,
        nacimiento: datos.nacimiento,
      }).then(function (resultado) {
        if (!resultado.ok) {
          if (resultado.code === 'exists') {
            fallar('Ya existe una cuenta con este correo. Usa “Inicia sesión” aquí abajo.');
          } else {
            fallar(resultado.message || 'No pudimos crear tu cuenta ahora. Inténtalo de nuevo.');
          }
          return;
        }

        // Cuenta creada. Guardamos el lead (para el negocio) y un espejo local
        // que servirá de respaldo si el perfil no carga en el recorrido.
        // La contraseña NO se guarda: ya vive (hasheada) en Supabase Auth y no
        // tiene por qué quedarse en el navegador.
        U.guardarLead({
          papa: datos.papa,
          mama: datos.mama,
          email: datos.email,
          bebe: datos.bebe,
          nacimiento: datos.nacimiento,
          registradoEn: datos.registradoEn,
        });

        // El lead es best-effort: pase lo que pase, el usuario entra.
        enviarLead(datos).then(function () {
          U.irARecorrido();
        });
      });
    });

    // Al escribir, limpiar el error de ese campo
    ['papa', 'email', 'password', 'bebe', 'nacimiento'].forEach(function (campo) {
      var input = document.getElementById(campo);
      if (input) {
        input.addEventListener('input', function () {
          U.limpiarError(campo);
          mostrarMensajeRegistro('');
        });
      }
    });
  }

  /* ------------------------------------------------------------------
     Estado "ya tienes sesión": el formulario sobra, se abre la puerta.
     ------------------------------------------------------------------ */
  function mostrarEstadoConSesion() {
    var conSesion = document.getElementById('registro-con-sesion');
    if (form) form.hidden = true;
    if (conSesion) conSesion.hidden = false;
    U.renderIconos();
  }

  /* ------------------------------------------------------------------
     De vuelta del área privada: dos formas de llegar aquí.
     ------------------------------------------------------------------ */
  function mensajeDeVuelta() {
    var busqueda = window.location.search;

    // 1. Cerró sesión a propósito. Se le tranquiliza: su avance no se perdió,
    //    solo se limpió este navegador.
    if (busqueda.indexOf('sesion=cerrada') !== -1) {
      U.mostrarToast('Sesión cerrada. Tu avance queda guardado en tu cuenta 💛');
      return;
    }

    // 2. Llegó al recorrido sin sesión (o le caducó): le abrimos el login.
    if (busqueda.indexOf('sesion=expirada') !== -1) {
      U.mostrarToast('Inicia sesión para volver a tu recorrido 💛');
      if (window.NIDO_AUTH && typeof window.NIDO_AUTH.abrirLogin === 'function') {
        window.NIDO_AUTH.abrirLogin();
      }
    }
  }

  /* ------------------------------------------------------------------
     Init
     ------------------------------------------------------------------ */
  pintarCategorias();
  pintarVistazo();
  U.renderIconos(); // iconos estáticos del HTML (marca, hero, perks, footer)

  // La sesión nos la cuenta auth.js con el evento `nido:auth`. No la
  // consultamos por nuestra cuenta: auth.js se carga DESPUÉS que este archivo,
  // así que window.NIDO_AUTH aún no existiría cuando hiciera falta.
  var sesionResuelta = false;

  document.addEventListener('nido:auth', function (e) {
    if (registrando) return;    // el submit del registro dirige su propia salida
    if (sesionResuelta) return; // solo decidimos con el primer aviso
    sesionResuelta = true;

    var user = e.detail && e.detail.user;

    if (user) {
      // Con sesión, el sitio de esta persona es su recorrido... salvo que haya
      // llegado con el botón "atrás": ahí redirigir la dejaría rebotando sin
      // poder salir. En ese caso nos quedamos y le abrimos la puerta a mano.
      if (U.esNavegacionAtras()) {
        mostrarEstadoConSesion();
      } else {
        U.irARecorrido();
      }
      return;
    }

    mensajeDeVuelta();
  });
})();
