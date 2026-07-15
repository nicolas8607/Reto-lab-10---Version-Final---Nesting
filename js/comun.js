/* =========================================================
   Nido — comun.js
   Utilidades compartidas por las DOS páginas del sitio:
     - index.html      (landing pública)  → landing.js
     - recorrido.html  (área privada)     → recorrido.js

   Aquí vive todo lo que ambas necesitan: estado en localStorage,
   cálculo del día del bebé, toast, errores de campo, iconos, y las
   puertas entre las dos páginas (redirección + limpieza al salir).

   Cargar DESPUÉS de supabase-client.js y content.js, y ANTES de
   landing.js / recorrido.js / auth.js. Expone window.NIDO_UTIL.
   ========================================================= */

(function () {
  'use strict';

  var SB = window.NIDO_SB || null;
  var TOTAL_DIAS = (window.NIDO_CONTENT && window.NIDO_CONTENT.TOTAL_DIAS) || 30;

  /* ------------------------------------------------------------------
     Claves de localStorage
     Nota de naming: la marca es "Nesting" pero el prefijo interno sigue
     siendo `nido:` (ver CLAUDE.md). No renombrar a medias.
     ------------------------------------------------------------------ */
  var LS_LEAD = 'nido:lead';
  var LS_PROGRESO = 'nido:progreso';
  var LS_SESION = 'nido:sb-session'; // storageKey del cliente Supabase

  // Rutas de las dos páginas
  var RUTA_LANDING = 'index.html';
  var RUTA_RECORRIDO = 'recorrido.html';

  /* ------------------------------------------------------------------
     Estado en localStorage
     ------------------------------------------------------------------ */
  function leerJSON(clave, porDefecto) {
    try {
      var raw = localStorage.getItem(clave);
      return raw ? JSON.parse(raw) : porDefecto;
    } catch (_) {
      return porDefecto;
    }
  }

  function guardarJSON(clave, valor) {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch (_) {
      /* almacenamiento lleno o bloqueado: seguimos sin romper la UI */
    }
  }

  // El progreso que ve la UI vive siempre en el espejo local (síncrono).
  // Con sesión, además se sincroniza con Supabase (ver recorrido.js).
  function getProgreso() {
    var arr = leerJSON(LS_PROGRESO, []);
    return Array.isArray(arr) ? arr : [];
  }
  function setProgreso(arr) {
    guardarJSON(LS_PROGRESO, arr);
  }

  function getLead() {
    return leerJSON(LS_LEAD, null);
  }
  function guardarLead(datos) {
    guardarJSON(LS_LEAD, datos);
  }

  /* ------------------------------------------------------------------
     Limpieza al cerrar sesión
     Borra SOLO este navegador. En la nube (Supabase) no se toca nada:
     el progreso y el perfil siguen esperando al usuario cuando vuelva.
     ------------------------------------------------------------------ */
  function limpiarDatosLocales() {
    try {
      localStorage.removeItem(LS_LEAD);
      localStorage.removeItem(LS_PROGRESO);

      // Red de seguridad: si signOut() falló (sin red, por ejemplo), el token
      // podría seguir guardado. Lo quitamos igual para no dejar al usuario
      // "medio dentro". Cubrimos nuestra storageKey y el prefijo por defecto.
      Object.keys(localStorage).forEach(function (clave) {
        if (clave === LS_SESION || clave.indexOf('sb-') === 0) {
          localStorage.removeItem(clave);
        }
      });
    } catch (_) {
      /* almacenamiento bloqueado: no hay nada más que podamos hacer */
    }
  }

  /* ------------------------------------------------------------------
     Puertas entre las dos páginas
     ------------------------------------------------------------------ */
  // A la landing con `replace`: así el área privada NO queda en el historial
  // y el botón "atrás" no puede devolver al usuario a una página sin sesión.
  //   motivo 'salida'  → cerró sesión a propósito
  //   motivo 'sesion'  → llegó al área privada sin sesión (o le caducó)
  function irALanding(opts) {
    var url = RUTA_LANDING;
    var motivo = opts && opts.motivo;
    if (motivo === 'salida') url += '?sesion=cerrada';
    else if (motivo === 'sesion') url += '?sesion=expirada';
    window.location.replace(url);
  }

  function irARecorrido() {
    window.location.href = RUTA_RECORRIDO;
  }

  // Qué página se está viendo: <body data-pagina="landing|recorrido">
  function paginaActual() {
    return (document.body && document.body.dataset.pagina) || '';
  }

  // ¿Llegamos aquí con el botón atrás/adelante del navegador? Si es así, la
  // landing NO auto-redirige aunque haya sesión: hacerlo dejaría al usuario
  // rebotando sin poder salir hacia atrás.
  function esNavegacionAtras() {
    try {
      var nav = performance.getEntriesByType('navigation')[0];
      return !!nav && nav.type === 'back_forward';
    } catch (_) {
      return false;
    }
  }

  // Sesión recordada por Supabase (o null). Nunca rechaza: si algo falla,
  // resolvemos como invitado en vez de romper la página.
  function sesionInicial() {
    if (!SB) return Promise.resolve(null);
    return SB.auth.getSession()
      .then(function (res) {
        return (res && res.data && res.data.session) ? res.data.session.user : null;
      })
      .catch(function () {
        return null;
      });
  }

  /* ------------------------------------------------------------------
     Día del primer mes según la fecha de nacimiento
     ------------------------------------------------------------------ */
  // Estado completo, para que la UI pueda hablarle distinto a cada familia:
  //   'en-curso'    → el bebé está entre el día 1 y el 30
  //   'antes'       → aún no nace (fecha futura)
  //   'despues'     → ya pasó su primer mes
  //   'desconocido' → no tenemos fecha válida
  function estadoBebe(fechaNacimientoISO) {
    if (!fechaNacimientoISO) return { estado: 'desconocido', dia: null };

    var nac = new Date(fechaNacimientoISO + 'T00:00:00');
    if (isNaN(nac.getTime())) return { estado: 'desconocido', dia: null };

    var hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    var msPorDia = 24 * 60 * 60 * 1000;
    var diff = Math.floor((hoy - nac) / msPorDia) + 1; // día 1 = día de nacimiento

    if (diff < 1) return { estado: 'antes', dia: null };
    if (diff > TOTAL_DIAS) return { estado: 'despues', dia: null };
    return { estado: 'en-curso', dia: diff };
  }

  // Atajo: el número de día si está en curso, o null.
  function diaActualDelBebe(fechaNacimientoISO) {
    return estadoBebe(fechaNacimientoISO).dia;
  }

  /* ------------------------------------------------------------------
     Iconos (Lucide)
     ------------------------------------------------------------------ */
  // Convierte los <i data-lucide="..."> del DOM en SVGs. Llamar tras cada
  // render que inserte iconos nuevos.
  function renderIconos() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // <i> de Lucide como string, para inyectar en innerHTML.
  function iconoHTML(nombre, tam) {
    return '<i data-lucide="' + nombre + '" width="' + tam + '" height="' + tam + '"></i>';
  }

  /* ------------------------------------------------------------------
     Errores junto al campo (nunca se pierde lo que el usuario escribió)
     ------------------------------------------------------------------ */
  function mostrarError(campo, mensaje) {
    var input = document.getElementById(campo);
    var span = document.querySelector('[data-error-for="' + campo + '"]');
    if (input) input.classList.add('invalido');
    if (span) span.textContent = mensaje;
  }

  function limpiarError(campo) {
    var input = document.getElementById(campo);
    var span = document.querySelector('[data-error-for="' + campo + '"]');
    if (input) input.classList.remove('invalido');
    if (span) span.textContent = '';
  }

  /* ------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------ */
  var toastTimer = null;
  function mostrarToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('toast--visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('toast--visible');
    }, 2600);
  }

  /* ------------------------------------------------------------------
     API pública
     ------------------------------------------------------------------ */
  window.NIDO_UTIL = {
    // claves
    LS_LEAD: LS_LEAD,
    LS_PROGRESO: LS_PROGRESO,
    // estado local
    leerJSON: leerJSON,
    guardarJSON: guardarJSON,
    getProgreso: getProgreso,
    setProgreso: setProgreso,
    getLead: getLead,
    guardarLead: guardarLead,
    limpiarDatosLocales: limpiarDatosLocales,
    // navegación entre páginas
    irALanding: irALanding,
    irARecorrido: irARecorrido,
    paginaActual: paginaActual,
    esNavegacionAtras: esNavegacionAtras,
    sesionInicial: sesionInicial,
    // bebé
    estadoBebe: estadoBebe,
    diaActualDelBebe: diaActualDelBebe,
    // UI
    renderIconos: renderIconos,
    iconoHTML: iconoHTML,
    mostrarError: mostrarError,
    limpiarError: limpiarError,
    mostrarToast: mostrarToast,
  };
})();
