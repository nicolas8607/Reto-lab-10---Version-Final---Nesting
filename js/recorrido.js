/* =========================================================
   Nido — recorrido.js
   Lógica del ÁREA PRIVADA (recorrido.html):
     1. Guard de sesión: sin sesión no se pinta nada, se vuelve a la landing
     2. Cabecera propia: saludo + en qué día del primer mes va el bebé
     3. Recorrido de los 30 días + modal de cada día
     4. Progreso: optimista en localStorage, sincronizado con Supabase

   Se habla con auth.js SOLO por el evento `nido:auth` y por window.NIDO_AUTH.
   ========================================================= */

(function () {
  'use strict';

  var CATEGORIAS = window.NIDO_CONTENT.CATEGORIAS;
  var DIAS = window.NIDO_CONTENT.DIAS;
  var TOTAL_DIAS = window.NIDO_CONTENT.TOTAL_DIAS;

  var U = window.NIDO_UTIL;
  var SB = window.NIDO_SB || null;

  // Id del usuario con sesión activa. Lo actualiza el evento `nido:auth`.
  var sbUserId = null;

  // Perfil de la cuenta ({ nombre, bebe, nacimiento }); llega por `nido:auth`.
  var perfilActual = null;

  // ¿Ya revelamos la página? (el guard corre una sola vez)
  var revelada = false;

  // Índice rápido de días con contenido redactado
  var diasPorNumero = new Map(DIAS.map(function (d) { return [d.dia, d]; }));

  /* ------------------------------------------------------------------
     Progreso en la nube (Supabase) — tabla `progreso`
     ------------------------------------------------------------------ */
  function guardarProgresoRemoto(userId, dias) {
    if (!SB) return Promise.resolve({ error: true });
    return SB.from('progreso')
      .upsert({ user_id: userId, dias: dias, actualizado_en: new Date().toISOString() })
      .then(function (res) { return res; })
      .catch(function () { return { error: true }; });
  }

  /* ------------------------------------------------------------------
     Mi cabecera: saludo + estado del bebé
     Los datos salen del PERFIL de la cuenta. Si el perfil no cargó (red
     caída), caemos al lead local; y si tampoco hay, saludamos genérico.
     Nunca se bloquea la página por esto.
     ------------------------------------------------------------------ */
  function datosDeLaFamilia() {
    if (perfilActual && (perfilActual.nombre || perfilActual.bebe)) return perfilActual;
    var lead = U.getLead();
    if (lead) {
      return {
        nombre: lead.papa || lead.mama || '',
        bebe: lead.bebe || '',
        nacimiento: lead.nacimiento || '',
      };
    }
    return { nombre: '', bebe: '', nacimiento: '' };
  }

  function pintarMiCabecera() {
    var datos = datosDeLaFamilia();
    var saludoEl = document.getElementById('saludo');
    var estadoEl = document.getElementById('estado-bebe');

    if (saludoEl) {
      var nombreCorto = String(datos.nombre || '').split(' ')[0];
      saludoEl.textContent = nombreCorto ? '¡Hola, ' + nombreCorto + '!' : '¡Hola!';
    }
    if (!estadoEl) return;

    var bebe = datos.bebe || 'tu bebé';
    var info = U.estadoBebe(datos.nacimiento);

    if (info.estado === 'en-curso') {
      estadoEl.innerHTML =
        bebe + ' está en el <strong>día ' + info.dia + '</strong> de su primer mes. ' +
        'Abajo te marcamos lo que toca hoy.';
    } else if (info.estado === 'antes') {
      estadoEl.textContent =
        '¡Qué emoción, ' + bebe + ' aún viene en camino! Puedes ir leyendo el Día 1 ' +
        'para llegar preparados.';
    } else if (info.estado === 'despues') {
      estadoEl.textContent =
        bebe + ' ya pasó su primer mes, ¡felicidades! Todo el recorrido queda aquí ' +
        'para que repases el día que quieras.';
    } else {
      estadoEl.textContent =
        'Añade la fecha de nacimiento en tu perfil y te diremos qué día toca hoy.';
    }
  }

  /* ------------------------------------------------------------------
     Render: recorrido de 30 días
     ------------------------------------------------------------------ */
  function pintarDias() {
    var cont = document.getElementById('dias-grid');
    if (!cont) return;
    cont.innerHTML = '';

    var progreso = U.getProgreso();
    var datos = datosDeLaFamilia();
    var info = U.estadoBebe(datos.nacimiento);

    // El día destacado: el que toca hoy o, si el bebé aún no nace, el Día 1
    // como punto de partida (con otra etiqueta: no es "hoy", es "empieza aquí").
    var diaDestacado = info.estado === 'en-curso' ? info.dia
      : info.estado === 'antes' ? 1
      : null;
    var etiquetaDestacado = info.estado === 'antes' ? 'Empieza aquí' : 'Hoy';

    for (var n = 1; n <= TOTAL_DIAS; n++) {
      var dato = diasPorNumero.get(n);
      var leido = progreso.indexOf(n) !== -1;
      var destacado = n === diaDestacado;

      if (dato) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'dia-card' +
          (leido ? ' dia-card--leido' : '') +
          (destacado ? ' dia-card--hoy' : '');
        btn.setAttribute('data-dia', String(n));
        btn.setAttribute('aria-label', 'Día ' + n + ': ' + dato.titulo + (leido ? ' (leído)' : ''));

        var dots = dato.retos.map(function (r) {
          var cat = CATEGORIAS[r.categoria];
          var color = cat ? cat.color : 'var(--durazno)';
          return '<span class="dia-card__cat-dot" style="--dot:' + color + '"></span>';
        }).join('');

        btn.innerHTML =
          (destacado ? '<span class="dia-card__hoy-tag">' + etiquetaDestacado + '</span>' : '') +
          '<span class="dia-card__check" aria-hidden="true">✓</span>' +
          '<span class="dia-card__num">Día ' + n + '</span>' +
          '<span class="dia-card__titulo">' + dato.titulo + '</span>' +
          '<p class="dia-card__resumen">' + dato.resumen + '</p>' +
          '<span class="dia-card__cats">' + dots + '</span>';

        btn.addEventListener('click', (function (num) {
          return function () { abrirModal(num); };
        })(n));
        cont.appendChild(btn);
      } else {
        // Día sin contenido todavía → "próximamente"
        var div = document.createElement('div');
        div.className = 'dia-card dia-card--proximamente';
        div.setAttribute('aria-label', 'Día ' + n + ': próximamente');
        div.innerHTML =
          '<span class="dia-card__num">Día ' + n + '</span>' +
          '<span class="dia-card__titulo" style="opacity:.6">Muy pronto</span>' +
          '<span class="dia-card__badge">Próximamente</span>';
        cont.appendChild(div);
      }
    }

    actualizarProgresoUI();
  }

  /* ------------------------------------------------------------------
     Progreso: barra, contador y estado vacío
     ------------------------------------------------------------------ */
  function actualizarProgresoUI() {
    var progreso = U.getProgreso();
    var leidos = progreso.filter(function (n) { return diasPorNumero.has(n); }).length;

    var fill = document.getElementById('progreso-fill');
    var label = document.getElementById('progreso-label');
    var vacio = document.getElementById('progreso-vacio');

    var pct = Math.round((leidos / TOTAL_DIAS) * 100);
    if (fill) fill.style.width = pct + '%';
    if (label) label.textContent = leidos + ' de ' + TOTAL_DIAS + ' días leídos';
    if (vacio) vacio.hidden = leidos > 0;
  }

  /* ------------------------------------------------------------------
     Modal de día
     ------------------------------------------------------------------ */
  var modal = document.getElementById('modal-dia');
  var ultimoFoco = null;

  function abrirModal(n) {
    var dato = diasPorNumero.get(n);
    if (!dato || !modal) return;

    ultimoFoco = document.activeElement;

    document.getElementById('modal-dia-num').textContent = 'Día ' + n + ' de ' + TOTAL_DIAS;
    document.getElementById('modal-titulo').textContent = dato.titulo;

    // Retos
    document.getElementById('modal-retos').innerHTML = dato.retos.map(function (r) {
      var cat = CATEGORIAS[r.categoria] ||
        { nombre: r.categoria, icono: 'tag', color: 'var(--durazno)' };
      return (
        '<div class="reto" style="--reto-color:' + cat.color + '">' +
        '<span class="reto__cat">' + U.iconoHTML(cat.icono, 15) + ' ' + cat.nombre + '</span>' +
        '<h4 class="reto__titulo">' + r.titulo + '</h4>' +
        '<p class="reto__texto">' + r.texto + '</p>' +
        '</div>'
      );
    }).join('');

    // Consejo (con icono de corazón como gesto cálido)
    var consejoTexto = String(dato.consejo)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    document.getElementById('modal-consejo').innerHTML =
      '<i class="consejo-icono" data-lucide="heart" width="16" height="16"></i>' + consejoTexto;

    // Botón leído / no leído
    var btnLeido = document.getElementById('modal-toggle-leido');
    sincronizarBotonLeido(btnLeido, n);
    btnLeido.onclick = function () {
      toggleLeido(n);
      sincronizarBotonLeido(btnLeido, n);
    };

    U.renderIconos(); // convierte los <i data-lucide> recién insertados
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    btnLeido.focus();
  }

  function sincronizarBotonLeido(btn, n) {
    var leido = U.getProgreso().indexOf(n) !== -1;
    btn.textContent = leido ? '✓ Leído — marcar como pendiente' : 'Marcar como leído';
    btn.classList.toggle('btn--ghost', leido);
  }

  function cerrarModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (ultimoFoco && typeof ultimoFoco.focus === 'function') ultimoFoco.focus();
  }

  function toggleLeido(n) {
    var progreso = U.getProgreso();
    var idx = progreso.indexOf(n);
    if (idx === -1) {
      progreso.push(n);
      U.mostrarToast('¡Día ' + n + ' marcado como leído! 💛');
    } else {
      progreso.splice(idx, 1);
    }
    U.setProgreso(progreso);            // optimista: espejo local ya
    if (sbUserId) {                     // con sesión: sincronizar en segundo plano
      guardarProgresoRemoto(sbUserId, progreso);
    }
    pintarDias(); // re-render para reflejar el check en la tarjeta
  }

  // Cerrar modal: overlay, botón X y tecla Escape
  if (modal) {
    modal.querySelectorAll('[data-close-modal]').forEach(function (el) {
      el.addEventListener('click', cerrarModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) cerrarModal();
    });
  }

  /* ------------------------------------------------------------------
     Revelar la página (solo cuando sabemos que hay sesión)
     ------------------------------------------------------------------ */
  function revelar() {
    if (revelada) return;
    revelada = true;

    var precarga = document.getElementById('pre-carga');
    if (precarga) precarga.remove();

    ['site-header', 'main', 'site-footer'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = false;
    });

    pintarMiCabecera();
    pintarDias();
    U.renderIconos();
  }

  /* ------------------------------------------------------------------
     Sesión: guard + sincronización de progreso
     - Con sesión: fusiona (unión) el progreso local con el de la cuenta.
       merge_progreso() lo hace ATÓMICO en el servidor: una lectura vacía
       no puede borrar lo que ya había en la nube.
     - Sin sesión: de vuelta a la landing (aquí no hay nada que ver).
     ------------------------------------------------------------------ */
  document.addEventListener('nido:auth', function (e) {
    var user = e.detail && e.detail.user;
    var perfil = e.detail && e.detail.perfil;

    if (!user) {
      // Sesión caducada, cerrada aquí, o cerrada en otra pestaña.
      U.irALanding({ motivo: 'sesion' });
      return;
    }

    sbUserId = user.id;
    if (perfil) perfilActual = perfil;

    revelar();
    pintarMiCabecera(); // el perfil puede llegar en un segundo evento

    if (SB) {
      SB.rpc('merge_progreso', { p_dias: U.getProgreso() }).then(function (res) {
        if (!res.error && Array.isArray(res.data)) {
          U.setProgreso(res.data); // espejo local = fusión autoritativa
          pintarDias();
        }
        // Si falla (p. ej. el token aún no está adjunto), no tocamos nada:
        // otro disparo de `nido:auth` completará la fusión.
      });
    }
  });

  /* ------------------------------------------------------------------
     Init: el guard. Sin sesión, esta página no llega a pintarse nunca.
     ------------------------------------------------------------------ */
  U.sesionInicial().then(function (user) {
    if (!user) {
      U.irALanding({ motivo: 'sesion' });
      return;
    }
    // Con sesión: revelamos ya (sin esperar al perfil) para que la espera sea
    // corta. La cabecera se completa cuando `nido:auth` traiga el perfil.
    sbUserId = user.id;
    revelar();
  });
})();
