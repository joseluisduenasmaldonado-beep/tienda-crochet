/**
 * Rutas por hash: `index.html#p/bolso-margarita` abre el detalle de ese
 * producto. Permite compartir el enlace de una pieza por WhatsApp o redes
 * y que el botón "atrás" del celular cierre el detalle.
 */
(function (Tienda) {
  'use strict';

  const PREFIJO = '#p/';

  function idDesdeHash(hash) {
    if (!hash || !hash.startsWith(PREFIJO)) return null;
    try {
      return decodeURIComponent(hash.slice(PREFIJO.length)) || null;
    } catch (error) {
      return null;
    }
  }

  function enlaceDeProducto(id) {
    return PREFIJO + encodeURIComponent(id);
  }

  function iniciar(opciones) {
    function procesar() {
      const id = idDesdeHash(window.location.hash);
      if (id) opciones.alProducto(id);
      else opciones.alSalirDeProducto();
    }

    window.addEventListener('hashchange', procesar);
    procesar();

    /** Quita el hash del producto sin dejar rastro en el historial ni mover el scroll. */
    function salirDeProducto() {
      if (!idDesdeHash(window.location.hash)) return;
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (error) {
        window.location.hash = '';
      }
    }

    return { salirDeProducto };
  }

  Tienda.rutas = { iniciar, idDesdeHash, enlaceDeProducto };
})(window.Tienda = window.Tienda || {});
