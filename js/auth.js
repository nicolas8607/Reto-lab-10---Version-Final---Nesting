/* =========================================================
   Nido — auth.js
   Cuentas de usuario con SUPABASE AUTH. Se carga en las DOS páginas,
   pero no hace lo mismo en cada una:

     · index.html (landing)     → modal de LOGIN + botón de la cabecera.
                                  Entrar bien lleva a recorrido.html.
     · recorrido.html (privada) → modal de PERFIL + "Cerrar sesión".
                                  Salir limpia este navegador y vuelve a la landing.

   La contraseña la gestiona Supabase del lado del servidor.
   Emite el evento `nido:auth` con { user, perfil } en cada cambio de sesión;
   landing.js y recorrido.js escuchan ese evento (no se llaman entre sí).
   ========================================================= */

(function () {
  'use strict';

  var SB = window.NIDO_SB;
  var U = window.NIDO_UTIL;

  var modal = document.getElementById('modal-auth');
  var esRecorrido = U.paginaActual() === 'recorrido';

  /* ------------------------------------------------------------------
     Estado en memoria
     ------------------------------------------------------------------ */
  var usuarioActual = null; // objeto user de Supabase (o null)
  var perfilActual = null;  // { nombre, bebe, nacimiento } (o null)
  var cerrandoSesion = false; // durante el logout, la salida la dirige cerrarSesion()

  /* ------------------------------------------------------------------
     Referencias al DOM. OJO: cada página tiene solo UNA de las dos vistas,
     así que todo aquí debe tolerar que la otra no exista.
     ------------------------------------------------------------------ */
  var vistas = {
    login: document.getElementById('auth-vista-login'),
    perfil: document.getElementById('auth-vista-perfil'),
  };
  var formLogin = document.getElementById('form-login');
  var formPerfil = document.getElementById('form-perfil');
  var navAuth = document.getElementById('nav-auth');

  var ultimoFoco = null;

  /* ------------------------------------------------------------------
     Validaciones compartidas
     ------------------------------------------------------------------ */
  var RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function fechaNoFutura(valorISO) {
    if (!valorISO) return false;
    var f = new Date(valorISO + 'T00:00:00');
    if (isNaN(f.getTime())) return false;
    var hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return f <= hoy;
  }

  // Mensaje general (no atado a un campo), p. ej. login incorrecto
  function mostrarMensajeForm(idContenedor, mensaje) {
    var el = document.getElementById(idContenedor);
    if (el) el.textContent = mensaje;
  }

  // Espera a una promesa, pero nunca más de `ms`. Sirve para que un fallo de
  // red no deje al usuario atrapado esperando (p. ej. al cerrar sesión).
  function conTope(promesa, ms) {
    return new Promise(function (resolve) {
      var resuelto = false;
      function terminar() {
        if (resuelto) return;
        resuelto = true;
        resolve();
      }
      setTimeout(terminar, ms);
      Promise.resolve(promesa).then(terminar, terminar);
    });
  }

  /* ------------------------------------------------------------------
     Supabase: perfil (tabla `perfiles`)
     ------------------------------------------------------------------ */
  function cargarPerfil(userId) {
    if (!SB) return Promise.resolve(null);
    return SB.from('perfiles')
      .select('nombre,bebe,nacimiento')
      .eq('id', userId)
      .maybeSingle()
      .then(function (res) {
        if (res.error) return null;
        return res.data || null;
      })
      .catch(function () {
        return null;
      });
  }

  function guardarPerfil(userId, datos) {
    if (!SB) return Promise.resolve({ error: true });
    return SB.from('perfiles')
      .upsert({
        id: userId,
        nombre: datos.nombre,
        bebe: datos.bebe,
        nacimiento: datos.nacimiento,
        actualizado_en: new Date().toISOString(),
      })
      .then(function (res) { return res; })
      .catch(function () { return { error: true }; });
  }

  /* ------------------------------------------------------------------
     Avisar a landing.js / recorrido.js del cambio de sesión
     ------------------------------------------------------------------ */
  function emitirAuth(user, perfil) {
    // Durante el logout no emitimos: la salida la dirige cerrarSesion(), y un
    // evento con user=null haría que recorrido.js redirigiera por su cuenta
    // (con el mensaje equivocado, el de "sesión expirada").
    if (cerrandoSesion) return;

    document.dispatchEvent(new CustomEvent('nido:auth', {
      detail: { user: user || null, perfil: perfil || null },
    }));
  }

  /* ------------------------------------------------------------------
     Cabecera: dice cosas distintas en cada página
     ------------------------------------------------------------------ */
  function pintarCabecera() {
    if (!navAuth) return;
    navAuth.innerHTML = '';

    // Área privada: saludo (abre el perfil) + cerrar sesión.
    if (esRecorrido) {
      if (!usuarioActual) return; // sin sesión no llegamos a pintar nada aquí

      var saludo = document.createElement('button');
      saludo.type = 'button';
      saludo.className = 'btn btn--small nav-auth__perfil';
      var nombre = (perfilActual && perfilActual.nombre) || '';
      var nombreCorto = nombre.split(' ')[0] || 'Mi perfil';
      saludo.textContent = 'Hola, ' + nombreCorto;
      saludo.addEventListener('click', function () { abrirAuth('perfil'); });

      var salir = document.createElement('button');
      salir.type = 'button';
      salir.className = 'nav-auth__link';
      salir.textContent = 'Cerrar sesión';
      salir.addEventListener('click', cerrarSesion);

      navAuth.appendChild(saludo);
      navAuth.appendChild(salir);
      return;
    }

    // Landing: con sesión, la puerta a su recorrido; sin ella, el login.
    if (usuarioActual) {
      var irRecorrido = document.createElement('button');
      irRecorrido.type = 'button';
      irRecorrido.className = 'btn btn--small';
      irRecorrido.textContent = 'Ir a mi recorrido';
      irRecorrido.addEventListener('click', function () { U.irARecorrido(); });
      navAuth.appendChild(irRecorrido);
    } else {
      var entrar = document.createElement('button');
      entrar.type = 'button';
      entrar.className = 'btn btn--small btn--ghost';
      entrar.textContent = 'Iniciar sesión';
      entrar.addEventListener('click', function () { abrirAuth('login'); });
      navAuth.appendChild(entrar);
    }
  }

  /* ------------------------------------------------------------------
     Modal: abrir / cerrar / cambiar de vista
     ------------------------------------------------------------------ */
  function mostrarVista(nombre) {
    Object.keys(vistas).forEach(function (k) {
      if (vistas[k]) vistas[k].hidden = k !== nombre;
    });
  }

  function abrirAuth(vista) {
    if (!modal || !vistas[vista]) return; // esta página no tiene esa vista

    ultimoFoco = document.activeElement;

    if (vista === 'perfil') {
      if (!usuarioActual) return; // salvaguarda: sin sesión no hay perfil
      precargarPerfil();
    }
    mostrarVista(vista);

    // Limpiar errores y mensajes al abrir
    ['login-email', 'login-pass', 'perfil-nombre', 'perfil-bebe', 'perfil-nacimiento']
      .forEach(U.limpiarError);
    mostrarMensajeForm('login-mensaje', '');

    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    // Foco al primer campo útil de la vista
    var focoInicial = { login: 'login-email', perfil: 'perfil-nombre' }[vista];
    var el = document.getElementById(focoInicial);
    if (el) el.focus();
  }

  function cerrarAuth() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus();
  }

  /* ------------------------------------------------------------------
     Crear cuenta (Supabase Auth) — la invoca el formulario de la landing
     (landing.js), que es el ÚNICO punto de registro. No toca la UI del modal:
     crea la cuenta + perfil y avisa. Quien redirige es landing.js.
     Devuelve { ok, code, message }, con code = 'ok' | 'exists' | 'confirm' | 'error'.
     ------------------------------------------------------------------ */
  function crearCuenta(datos) {
    if (!SB) {
      return Promise.resolve({
        ok: false, code: 'error',
        message: 'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
      });
    }

    return SB.auth.signUp({
      email: datos.email,
      password: datos.password,
      options: { data: { nombre: datos.nombre, bebe: datos.bebe, nacimiento: datos.nacimiento } },
    })
      .then(function (res) {
        if (res.error) {
          var msg = String(res.error.message || '').toLowerCase();
          if (msg.indexOf('already') !== -1 || msg.indexOf('registered') !== -1) {
            return { ok: false, code: 'exists', message: 'Ya existe una cuenta con este correo.' };
          }
          return { ok: false, code: 'error', message: 'No pudimos crear tu cuenta ahora. Inténtalo de nuevo en un momento.' };
        }

        // Sin sesión => la confirmación de correo está activada en Supabase.
        if (!res.data || !res.data.session) {
          return {
            ok: false, code: 'confirm',
            message: 'Te enviamos un correo para confirmar tu cuenta. Confírmalo y luego inicia sesión.',
          };
        }

        // Acceso inmediato: guardamos el perfil con los datos del formulario.
        var user = res.data.user;
        return guardarPerfil(user.id, datos).then(function () {
          usuarioActual = user;
          perfilActual = { nombre: datos.nombre, bebe: datos.bebe, nacimiento: datos.nacimiento };
          pintarCabecera();
          emitirAuth(user, perfilActual);
          return { ok: true, code: 'ok', user: user };
        });
      })
      .catch(function () {
        return { ok: false, code: 'error', message: 'No pudimos crear tu cuenta ahora. Inténtalo de nuevo.' };
      });
  }

  /* ------------------------------------------------------------------
     Login (solo en la landing). Entrar bien = irse al recorrido.
     ------------------------------------------------------------------ */
  function manejarLogin(e) {
    e.preventDefault();
    ['login-email', 'login-pass'].forEach(U.limpiarError);
    mostrarMensajeForm('login-mensaje', '');

    if (!SB) {
      mostrarMensajeForm('login-mensaje',
        'No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.');
      return;
    }

    var email = formLogin['login-email'].value.trim();
    var password = formLogin['login-pass'].value;

    if (!email || !RE_EMAIL.test(email)) {
      U.mostrarError('login-email', 'Escribe un correo válido.');
      return;
    }
    if (!password) {
      U.mostrarError('login-pass', 'Escribe tu contraseña.');
      return;
    }

    var btn = formLogin.querySelector('button[type="submit"]');
    var textoOriginal = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Entrando…'; }

    SB.auth.signInWithPassword({ email: email, password: password })
      .then(function (res) {
        if (res.error || !res.data || !res.data.session) {
          if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
          // Mensaje genérico a propósito: no revelar si falló el correo o la
          // contraseña. Lo escrito se queda donde está.
          mostrarMensajeForm('login-mensaje', 'Correo o contraseña incorrectos.');
          return;
        }

        // Dentro. El recorrido es su sitio, no esta página.
        usuarioActual = res.data.user;
        cerrarAuth();
        U.irARecorrido();
      })
      .catch(function () {
        if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
        mostrarMensajeForm('login-mensaje', 'No pudimos iniciar sesión ahora. Inténtalo de nuevo.');
      });
  }

  /* ------------------------------------------------------------------
     Perfil: ver, editar (solo en el área privada)
     ------------------------------------------------------------------ */
  function precargarPerfil() {
    if (!usuarioActual || !formPerfil) return;

    var correoEl = document.getElementById('perfil-email');
    var saludoEl = document.getElementById('perfil-saludo');
    var perfil = perfilActual || {};

    if (correoEl) correoEl.textContent = usuarioActual.email || '';
    if (saludoEl) {
      var nombreCorto = (perfil.nombre || '').split(' ')[0] || 'familia';
      saludoEl.textContent = '¡Hola, ' + nombreCorto + '! 💛';
    }
    formPerfil['perfil-nombre'].value = perfil.nombre || '';
    formPerfil['perfil-bebe'].value = perfil.bebe || '';
    formPerfil['perfil-nacimiento'].value = perfil.nacimiento || '';

    ['perfil-nombre', 'perfil-bebe', 'perfil-nacimiento'].forEach(U.limpiarError);
  }

  function manejarGuardarPerfil(e) {
    e.preventDefault();
    if (!usuarioActual) return;

    ['perfil-nombre', 'perfil-bebe', 'perfil-nacimiento'].forEach(U.limpiarError);
    var nombre = formPerfil['perfil-nombre'].value.trim();
    var bebe = formPerfil['perfil-bebe'].value.trim();
    var nacimiento = formPerfil['perfil-nacimiento'].value;

    var ok = true;
    if (!nombre) { U.mostrarError('perfil-nombre', '¿Cómo te llamas?'); ok = false; }
    if (!bebe) { U.mostrarError('perfil-bebe', '¿Cómo se llama tu bebé?'); ok = false; }
    if (!nacimiento) {
      U.mostrarError('perfil-nacimiento', 'Necesitamos la fecha de nacimiento.');
      ok = false;
    } else if (!fechaNoFutura(nacimiento)) {
      U.mostrarError('perfil-nacimiento', 'La fecha no puede estar en el futuro.');
      ok = false;
    }
    if (!ok) return;

    var btn = formPerfil.querySelector('button[type="submit"]');
    var textoOriginal = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Guardando…'; }

    guardarPerfil(usuarioActual.id, { nombre: nombre, bebe: bebe, nacimiento: nacimiento })
      .then(function (res) {
        if (btn) { btn.disabled = false; btn.textContent = textoOriginal; }
        if (res && res.error) {
          U.mostrarToast('No pudimos guardar los cambios 😕');
          return;
        }
        perfilActual = { nombre: nombre, bebe: bebe, nacimiento: nacimiento };
        pintarCabecera();
        precargarPerfil();
        // El recorrido recalcula el saludo y el día "Hoy" con la fecha nueva.
        emitirAuth(usuarioActual, perfilActual);
        U.mostrarToast('Datos actualizados 💛');
      });
  }

  /* ------------------------------------------------------------------
     Cerrar sesión: se va de la cuenta Y limpia este navegador.
     En la nube NO se borra nada: el progreso y el perfil siguen esperando.
     ------------------------------------------------------------------ */
  function cerrarSesion() {
    if (cerrandoSesion) return;
    cerrandoSesion = true;

    usuarioActual = null;
    perfilActual = null;

    // Si la red no responde, no dejamos al usuario atrapado: a los 1,5 s
    // salimos igual y limpiamos en local (limpiarDatosLocales borra también
    // el token, así que la sesión no sobrevive aunque signOut haya fallado).
    var salida = SB ? SB.auth.signOut() : Promise.resolve();
    conTope(salida, 1500).then(function () {
      U.limpiarDatosLocales();
      U.irALanding({ motivo: 'salida' });
    });
  }

  /* ------------------------------------------------------------------
     Cableado de eventos
     ------------------------------------------------------------------ */
  if (formLogin) formLogin.addEventListener('submit', manejarLogin);
  if (formPerfil) formPerfil.addEventListener('submit', manejarGuardarPerfil);

  var btnLogoutPerfil = document.getElementById('perfil-logout');
  if (btnLogoutPerfil) btnLogoutPerfil.addEventListener('click', cerrarSesion);

  // Login → "Crear una cuenta": cierra el modal y baja al formulario.
  var irRegistro = document.getElementById('auth-ir-registro');
  if (irRegistro) {
    irRegistro.addEventListener('click', function (e) {
      e.preventDefault();
      cerrarAuth();
      var sec = document.getElementById('registro');
      if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(function () {
        var primer = document.getElementById('papa');
        if (primer) primer.focus();
      }, 400);
    });
  }

  // Formulario de la landing → "Inicia sesión": abre el modal.
  var irLogin = document.getElementById('registro-ir-login');
  if (irLogin) {
    irLogin.addEventListener('click', function (e) {
      e.preventDefault();
      abrirAuth('login');
    });
  }

  // Limpiar el error de cada campo al escribir
  ['login-email', 'login-pass', 'perfil-nombre', 'perfil-bebe', 'perfil-nacimiento']
    .forEach(function (campo) {
      var input = document.getElementById(campo);
      if (input) input.addEventListener('input', function () { U.limpiarError(campo); });
    });

  // Cerrar modal: overlay, X y Escape (cerrar el modal NO cierra sesión)
  if (modal) {
    modal.querySelectorAll('[data-close-auth]').forEach(function (el) {
      el.addEventListener('click', cerrarAuth);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) cerrarAuth();
    });
  }

  /* ------------------------------------------------------------------
     API pública para landing.js / recorrido.js
     ------------------------------------------------------------------ */
  window.NIDO_AUTH = {
    crearCuenta: crearCuenta,
    abrirLogin: function () { abrirAuth('login'); },
    abrirPerfil: function () { abrirAuth('perfil'); },
    haySesion: function () { return !!usuarioActual; },
    getPerfil: function () { return perfilActual; },
  };

  /* ------------------------------------------------------------------
     Init: escuchar los cambios de sesión de Supabase.
     onAuthStateChange dispara INITIAL_SESSION al suscribirse, así que
     rehidrata la sesión recordada sin llamadas extra.
     ------------------------------------------------------------------ */
  if (SB) {
    SB.auth.onAuthStateChange(function (_event, session) {
      if (cerrandoSesion) return; // la salida ya está en marcha

      var user = session ? session.user : null;
      usuarioActual = user;

      if (user) {
        pintarCabecera();
        emitirAuth(user, perfilActual); // primero lo que ya sabemos…
        cargarPerfil(user.id).then(function (perfil) {
          // Si la lectura llega vacía (p. ej. carrera con el upsert del signup),
          // conservamos el perfil que ya tengamos en memoria en vez de borrarlo.
          if (perfil) perfilActual = perfil;
          pintarCabecera();
          emitirAuth(user, perfilActual); // …y luego, el perfil completo
        });
      } else {
        perfilActual = null;
        pintarCabecera();
        emitirAuth(null, null);
      }
    });
  } else {
    // Sin cliente Supabase (el CDN no cargó): estado "invitado". Avisamos igual,
    // porque landing.js y recorrido.js esperan este evento para decidir qué hacer.
    pintarCabecera();
    emitirAuth(null, null);
  }
})();
