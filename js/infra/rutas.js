/**
 * Rutas por hash: `index.html#p/bolso-margarita` abre el detalle de ese
 * producto. Permite compartir el enlace de una pieza por WhatsApp o redes
 * y que el botón "atrás" del celular cierre el detalle. `#pedido` hace lo
 * mismo con el carrito.
 */
(function (Tienda) {
  'use strict';

  const PREFIJO = '#p/';
  const PEDIDO = '#pedido';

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
      else if (window.location.hash === PEDIDO) opciones.alPedido();
      else opciones.alSalir();
    }

    window.addEventListener('hashchange', procesar);
    procesar();

    /** Quita el hash sin mover el scroll. */
    function limpiarHash() {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch (error) {
        window.location.hash = '';
      }
    }

    function abrirPedido() {
      if (window.location.hash === PEDIDO) procesar();
      else window.location.hash = PEDIDO;
    }
    // Cada salida limpia solo su propia ruta: al pasar de una pieza al pedido, el hash ya es el nuevo.
    function salirDeProducto() {
      if (idDesdeHash(window.location.hash)) limpiarHash();
    }
    function salirDePedido() {
      if (window.location.hash === PEDIDO) limpiarHash();
    }

    return { abrirPedido, salirDeProducto, salirDePedido };
  }

  Tienda.rutas = { iniciar, idDesdeHash, enlaceDeProducto };
})(window.Tienda = window.Tienda || {});
