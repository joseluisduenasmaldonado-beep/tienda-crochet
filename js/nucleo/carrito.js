/**
 * Carrito ("tu pedido"): funciones puras que reciben la lista de ítems y
 * devuelven una lista nueva. Nunca modifican la original: así el estado
 * es predecible y fácil de probar.
 *
 * Ítem: { clave, productoId, nombre, precio, cantidad, opciones: {Color: "Beige"}, imagen }
 */
(function (Tienda) {
  'use strict';

  const CANTIDAD_MAXIMA = 99;

  function limitarCantidad(valor) {
    const numero = Math.floor(Number(valor));
    if (!Number.isFinite(numero) || numero < 1) return 1;
    return Math.min(CANTIDAD_MAXIMA, numero);
  }

  /** Mismo producto con distintas opciones (color, talla) = ítems distintos. */
  function claveDe(productoId, opciones) {
    const partes = Object.keys(opciones || {})
      .sort()
      .map((nombre) => nombre + '=' + opciones[nombre]);
    return partes.length ? productoId + '|' + partes.join(';') : productoId;
  }

  function agregar(items, producto, opciones, cantidad) {
    const seleccion = Object.assign({}, opciones || {});
    const clave = claveDe(producto.id, seleccion);
    const aSumar = limitarCantidad(cantidad);
    const existente = items.find((i) => i.clave === clave);
    if (existente) {
      return items.map((i) => (i.clave === clave ? Object.assign({}, i, { cantidad: limitarCantidad(i.cantidad + aSumar) }) : i));
    }
    return items.concat([{
      clave,
      productoId: producto.id,
      nombre: producto.nombre,
      precio: Tienda.catalogo.precioDeSeleccion(producto, seleccion),
      cantidad: aSumar,
      opciones: seleccion,
      imagen: Tienda.catalogo.fotoDeSeleccion(producto, seleccion),
    }]);
  }

  function quitar(items, clave) {
    return items.filter((i) => i.clave !== clave);
  }

  /** Cantidad 0 o inválida elimina el ítem. */
  function cambiarCantidad(items, clave, cantidad) {
    const numero = Math.floor(Number(cantidad));
    if (!Number.isFinite(numero) || numero <= 0) return quitar(items, clave);
    return items.map((i) => (i.clave === clave ? Object.assign({}, i, { cantidad: Math.min(CANTIDAD_MAXIMA, numero) }) : i));
  }

  function vaciar() {
    return [];
  }

  /**
   * Deshace un "Quitar" o un "Vaciar": devuelve los ítems que había, en su orden,
   * sin perder lo que el cliente haya cambiado o agregado mientras tanto.
   */
  function restaurar(items, anteriores) {
    const actuales = new Map(items.map((i) => [i.clave, i]));
    const habia = new Set(anteriores.map((i) => i.clave));
    return anteriores.map((i) => actuales.get(i.clave) || i).concat(items.filter((i) => !habia.has(i.clave)));
  }

  function tienePrecio(item) {
    return item.precio !== null && item.precio !== undefined && Number.isFinite(Number(item.precio));
  }

  /** Suma solo los ítems con precio conocido. */
  function total(items) {
    return items.reduce((suma, i) => suma + (tienePrecio(i) ? Number(i.precio) * i.cantidad : 0), 0);
  }

  function tienePreciosPorConfirmar(items) {
    return items.some((i) => !tienePrecio(i));
  }

  function cantidadTotal(items) {
    return items.reduce((suma, i) => suma + i.cantidad, 0);
  }

  /**
   * Reconcilia un carrito guardado en el navegador con el catálogo actual:
   * quita productos que ya no existen o están agotados y refresca nombre,
   * precio e imagen (la dueña pudo cambiarlos desde la última visita).
   */
  function sincronizar(itemsGuardados, productos) {
    if (!Array.isArray(itemsGuardados)) return [];
    return itemsGuardados
      .filter((i) => i && typeof i === 'object' && i.clave && i.productoId)
      .map((i) => {
        const producto = productos.find((p) => p.id === i.productoId);
        if (!producto || producto.disponibilidad === 'agotado') return null;
        const opciones = i.opciones && typeof i.opciones === 'object' ? i.opciones : {};
        return {
          clave: String(i.clave),
          productoId: producto.id,
          nombre: producto.nombre,
          precio: Tienda.catalogo.precioDeSeleccion(producto, opciones),
          cantidad: limitarCantidad(i.cantidad),
          opciones,
          imagen: Tienda.catalogo.fotoDeSeleccion(producto, opciones),
        };
      })
      .filter(Boolean);
  }

  Tienda.carrito = {
    CANTIDAD_MAXIMA,
    claveDe,
    agregar,
    quitar,
    cambiarCantidad,
    vaciar,
    restaurar,
    total,
    tienePreciosPorConfirmar,
    cantidadTotal,
    sincronizar,
  };
})(window.Tienda = window.Tienda || {});
