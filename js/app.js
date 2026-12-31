/**
 * Punto de entrada: lee datos/config.js y datos/productos.js, arma el
 * estado y conecta los módulos. Si los datos no cargan, muestra un
 * mensaje claro en pantalla en vez de una página en blanco.
 */
(function (Tienda) {
  'use strict';

  function mostrarErrorFatal(titulo, detalle) {
    const capa = Tienda.util.crear('div', null, 'error-fatal');
    const caja = Tienda.util.crear('div', null, 'error-fatal__caja');
    caja.appendChild(Tienda.util.crear('h2', titulo));
    const parrafo = Tienda.util.crear('p', 'Revisa el archivo indicado con el Bloc de notas o VS Code, o abre ');
    parrafo.appendChild(Tienda.util.crear('code', 'VALIDAR.cmd'));
    parrafo.appendChild(document.createTextNode(' en la carpeta de la tienda para ver el error exacto con su número de línea.'));
    caja.appendChild(parrafo);
    if (detalle) caja.appendChild(Tienda.util.crear('pre', detalle));
    capa.appendChild(caja);
    document.body.appendChild(capa);
  }

  function iniciar() {
    const config = window.TIENDA_CONFIG;
    const crudos = window.TIENDA_PRODUCTOS;

    if (!config || typeof config !== 'object') {
      mostrarErrorFatal('No se pudo leer datos/config.js', 'Es probable que falte una coma, una comilla o una llave. El archivo debe empezar con: window.TIENDA_CONFIG = {');
      return;
    }
    if (!Array.isArray(crudos)) {
      mostrarErrorFatal('No se pudo leer datos/productos.js', 'Es probable que falte una coma, una comilla o un corchete. El archivo debe empezar con: window.TIENDA_PRODUCTOS = [');
      return;
    }

    const productos = Tienda.catalogo.normalizarCatalogo(crudos);
    if (productos.length !== crudos.length) {
      console.warn('Se ignoraron ' + (crudos.length - productos.length) + ' producto(s) sin id, sin nombre o con id repetido. Abre VALIDAR.cmd para ver cuáles.');
    }

    const formato = Tienda.formato.crearFormateador(config.moneda);
    const carritoGuardado = Tienda.carrito.sincronizar(Tienda.almacen.leer('carrito', []), productos);

    const estado = Tienda.estado.crearEstado({
      productos,
      categoria: 'todas',
      busqueda: '',
      carrito: carritoGuardado,
      pedidoEnviado: false,
    });

    // Persistir el carrito cada vez que cambie.
    estado.suscribir((actual, anterior) => {
      if (actual.carrito !== anterior.carrito) Tienda.almacen.guardar('carrito', actual.carrito);
    });

    const whatsapp = Tienda.whatsapp.iniciar({ config });

    Tienda.cabecera.iniciar();
    Tienda.secciones.iniciar({ config, formato, whatsapp });

    let rutas = null;
    const carritoUi = Tienda.carritoUi.iniciar({
      estado,
      config,
      formato,
      whatsapp,
      alCerrar: () => { if (rutas) rutas.salirDePedido(); },
    });

    const productoUi = Tienda.productoUi.iniciar({
      estado,
      config,
      formato,
      whatsapp,
      alVerPedido: () => rutas.abrirPedido(),
      alCerrar: () => { if (rutas) rutas.salirDeProducto(); },
    });

    Tienda.catalogoUi.iniciar({ estado, config, formato });

    rutas = Tienda.rutas.iniciar({
      alProducto: (id) => {
        carritoUi.cerrar();
        productoUi.abrir(id);
      },
      alPedido: () => {
        productoUi.cerrar();
        carritoUi.abrir();
      },
      alSalir: () => [whatsapp, carritoUi, productoUi].forEach((dialogo) => dialogo.cerrar()),
    });

    document.getElementById('boton-carrito').addEventListener('click', () => rutas.abrirPedido());
  }

  document.addEventListener('DOMContentLoaded', () => {
    try {
      iniciar();
    } catch (error) {
      console.error(error);
      mostrarErrorFatal('La página no pudo iniciar', String(error && error.message ? error.message : error));
    }
  });
})(window.Tienda = window.Tienda || {});
