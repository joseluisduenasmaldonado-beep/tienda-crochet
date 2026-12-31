/**
 * Pedido: convierte el carrito en un mensaje de WhatsApp y arma el enlace
 * https://wa.me/<número>?text=<mensaje>. Es el único punto que "sabe" cómo
 * se envía un pedido: si algún día se cambia WhatsApp por un servidor,
 * este es el módulo a reemplazar.
 */
(function (Tienda) {
  'use strict';

  function limpiarNumero(numero) {
    return String(numero ?? '').replace(/\D/g, '');
  }

  /** Un número internacional tiene entre 8 y 15 dígitos (indicativo incluido). */
  function numeroValido(numero) {
    const limpio = limpiarNumero(numero);
    return limpio.length >= 8 && limpio.length <= 15;
  }

  function enlaceWhatsApp(numero, mensaje) {
    const texto = String(mensaje ?? '').replace(/ /g, ' ');
    return 'https://wa.me/' + limpiarNumero(numero) + '?text=' + encodeURIComponent(texto);
  }

  function describirOpciones(opciones) {
    const partes = Object.keys(opciones || {}).map((nombre) => nombre + ': ' + opciones[nombre]);
    return partes.length ? ' (' + partes.join(', ') + ')' : '';
  }

  function saludo(config) {
    const nombre = config && config.negocio && config.negocio.nombre ? ' ' + config.negocio.nombre : '';
    return '¡Hola' + nombre + '!';
  }

  /** Mensaje con la lista de ítems, total y los datos que haya escrito el cliente. */
  function construirMensajePedido(datos) {
    const items = datos.items || [];
    const cliente = datos.cliente || {};
    const formato = datos.formato;
    const lineas = [];

    lineas.push(saludo(datos.config) + ' 🧶 Quiero hacer este pedido:');
    lineas.push('');
    items.forEach((item, indice) => {
      const conPrecio = item.precio !== null && item.precio !== undefined && Number.isFinite(Number(item.precio));
      const subtotal = conPrecio ? formato.precio(Number(item.precio) * item.cantidad) : 'precio por confirmar';
      lineas.push((indice + 1) + '. ' + item.nombre + describirOpciones(item.opciones) + ' × ' + item.cantidad + ' — ' + subtotal);
    });
    lineas.push('');

    const total = Tienda.carrito.total(items);
    if (Tienda.carrito.tienePreciosPorConfirmar(items)) {
      lineas.push('*Subtotal:* ' + formato.precio(total) + ' (más los productos por confirmar)');
    } else {
      lineas.push('*Total productos:* ' + formato.precio(total));
    }
    lineas.push('_(El costo de envío se confirma por este medio)_');

    const nombre = String(cliente.nombre || '').trim();
    const ciudad = String(cliente.ciudad || '').trim();
    const notas = String(cliente.notas || '').trim();
    if (nombre || ciudad || notas) lineas.push('');
    if (nombre) lineas.push('*Mi nombre:* ' + nombre);
    if (ciudad) lineas.push('*Ciudad de envío:* ' + ciudad);
    if (notas) lineas.push('*Notas:* ' + notas);

    return lineas.join('\n');
  }

  /** Mensaje corto para preguntar por una sola pieza desde su detalle. */
  function construirMensajeConsulta(producto, config) {
    return saludo(config) + ' Me interesa *' + producto.nombre + '* que vi en tu catálogo. ¿Me das más información? 🧶';
  }

  /** Mensaje del botón flotante y del botón "Escríbeme". */
  function construirMensajeSaludo(config) {
    const personalizado = config && config.whatsapp && String(config.whatsapp.saludo || '').trim();
    return personalizado || (saludo(config) + ' Vi tu catálogo y quiero más información 🧶');
  }

  /**
   * Separa un mensaje en trozos con el formato de WhatsApp (*negrita*, _cursiva_)
   * para mostrarlo en pantalla tal como lo vería quien lo recibe.
   */
  function partirFormato(mensaje) {
    const texto = String(mensaje ?? '');
    const trozos = [];
    let desde = 0;
    for (const marca of texto.matchAll(/\*([^*\n]+)\*|_([^_\n]+)_/g)) {
      if (marca.index > desde) trozos.push({ texto: texto.slice(desde, marca.index), estilo: '' });
      trozos.push(marca[1] ? { texto: marca[1], estilo: 'negrita' } : { texto: marca[2], estilo: 'cursiva' });
      desde = marca.index + marca[0].length;
    }
    if (desde < texto.length) trozos.push({ texto: texto.slice(desde), estilo: '' });
    return trozos;
  }

  Tienda.pedido = {
    limpiarNumero,
    numeroValido,
    enlaceWhatsApp,
    construirMensajePedido,
    construirMensajeConsulta,
    construirMensajeSaludo,
    partirFormato,
  };
})(window.Tienda = window.Tienda || {});
