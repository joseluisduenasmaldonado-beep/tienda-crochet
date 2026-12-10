/**
 * Persistencia en el navegador (localStorage) con manejo de errores:
 * en modo incógnito o con almacenamiento bloqueado la página sigue
 * funcionando, solo que el pedido no sobrevive a recargar.
 */
(function (Tienda) {
  'use strict';

  const PREFIJO = 'tienda-crochet:';

  function leer(clave, porDefecto) {
    try {
      const crudo = window.localStorage.getItem(PREFIJO + clave);
      return crudo === null ? porDefecto : JSON.parse(crudo);
    } catch (error) {
      console.warn('No se pudo leer "' + clave + '" del almacenamiento local.', error);
      return porDefecto;
    }
  }

  function guardar(clave, valor) {
    try {
      window.localStorage.setItem(PREFIJO + clave, JSON.stringify(valor));
      return true;
    } catch (error) {
      console.warn('No se pudo guardar "' + clave + '" en el almacenamiento local.', error);
      return false;
    }
  }

  function borrar(clave) {
    try {
      window.localStorage.removeItem(PREFIJO + clave);
    } catch (error) {
      console.warn('No se pudo borrar "' + clave + '" del almacenamiento local.', error);
    }
  }

  Tienda.almacen = { leer, guardar, borrar };
})(window.Tienda = window.Tienda || {});
