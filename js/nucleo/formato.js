/**
 * Formato de precios según la moneda configurada en datos/config.js.
 * Usa Intl.NumberFormat: "es-CO" + "COP" → "$ 120.000"; "es-MX" + "MXN" → "$1,200.00".
 */
(function (Tienda) {
  'use strict';

  const TEXTO_SIN_PRECIO = 'Consultar precio';

  function crearFormateador(moneda) {
    const opciones = Object.assign({ codigo: 'COP', locale: 'es-CO', decimales: 0 }, moneda || {});
    let formateador;
    try {
      formateador = new Intl.NumberFormat(opciones.locale, {
        style: 'currency',
        currency: opciones.codigo,
        minimumFractionDigits: opciones.decimales,
        maximumFractionDigits: opciones.decimales,
      });
    } catch (error) {
      console.error('La moneda de datos/config.js no es válida; se mostrarán números simples.', error);
      formateador = { format: (valor) => String(valor) };
    }

    /** Devuelve el precio formateado o "Consultar precio" si no hay precio. */
    function precio(valor) {
      if (valor === null || valor === undefined || valor === '') return TEXTO_SIN_PRECIO;
      const numero = Number(valor);
      if (!Number.isFinite(numero)) return TEXTO_SIN_PRECIO;
      // Intl usa espacios duros (U+00A0); los cambiamos por espacios normales para que
      // el texto se vea igual en WhatsApp y en la página.
      return formateador.format(numero).replace(/ /g, ' ');
    }

    return { precio, TEXTO_SIN_PRECIO };
  }

  Tienda.formato = { crearFormateador, TEXTO_SIN_PRECIO };
})(window.Tienda = window.Tienda || {});
