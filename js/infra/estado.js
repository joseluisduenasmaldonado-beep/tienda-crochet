/**
 * Estado observable mínimo: un objeto inmutable que se reemplaza con
 * `actualizar(parcial)`; los suscriptores reciben (nuevo, anterior)
 * y deciden si tienen que repintar comparando referencias.
 */
(function (Tienda) {
  'use strict';

  function crearEstado(inicial) {
    let estado = Object.assign({}, inicial);
    const oyentes = new Set();

    function obtener() {
      return estado;
    }

    function actualizar(parcial) {
      const anterior = estado;
      estado = Object.assign({}, estado, parcial);
      oyentes.forEach((oyente) => {
        try {
          oyente(estado, anterior);
        } catch (error) {
          console.error('Error al reaccionar a un cambio de estado.', error);
        }
      });
    }

    function suscribir(oyente) {
      oyentes.add(oyente);
      return () => oyentes.delete(oyente);
    }

    return { obtener, actualizar, suscribir };
  }

  Tienda.estado = { crearEstado };
})(window.Tienda = window.Tienda || {});
