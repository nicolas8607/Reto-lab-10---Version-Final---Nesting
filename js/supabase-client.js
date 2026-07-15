/* =========================================================
   Nido — supabase-client.js
   Crea un único cliente Supabase compartido por toda la app.
   Debe cargarse DESPUÉS del script CDN de supabase-js y ANTES
   de app.js / auth.js. Expone window.NIDO_SB.

   Las claves de abajo son PÚBLICAS (pensadas para el navegador):
   la seguridad real la dan las políticas RLS de la base, no ocultar
   la key. Ver supabase/schema.sql.
   ========================================================= */

(function () {
  'use strict';

  // Credenciales del proyecto (Supabase → Settings → API)
  var SUPABASE_URL = 'https://wurgwjannkvmouciievp.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_lHuBxWMUdCePqG6wKcfTQg_hOYkAZOO';

  // El CDN de supabase-js expone window.supabase.createClient
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    console.error(
      '[Nido] supabase-js no se cargó. Revisa el <script> del CDN en index.html ' +
      'y que haya conexión. Las cuentas y el guardado en la nube quedarán deshabilitados.'
    );
    window.NIDO_SB = null;
    return;
  }

  window.NIDO_SB = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      persistSession: true,     // recordar la sesión entre visitas
      autoRefreshToken: true,
      storageKey: 'nido:sb-session',
    },
  });
})();
