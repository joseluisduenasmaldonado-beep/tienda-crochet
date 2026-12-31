/**
 * Catálogo en pantalla: chips de categoría, buscador, rejilla de tarjetas
 * y carrusel de favoritos. Cada tarjeta es un enlace #p/<id>, así el
 * detalle se abre por ruta y cada pieza tiene su propio enlace compartible.
 */
(function (Tienda) {
  'use strict';

  function iniciar(dependencias) {
    const estado = dependencias.estado;
    const config = dependencias.config;
    const formato = dependencias.formato;
    const util = Tienda.util;
    const catalogo = Tienda.catalogo;

    const rejilla = util.seleccionar('#rejilla-productos');
    const chips = util.seleccionar('#chips-categorias');
    const buscador = util.seleccionar('#buscador');
    const resumen = util.seleccionar('#catalogo-resumen');
    const vacio = util.seleccionar('#catalogo-vacio');
    const seccionFavoritos = util.seleccionar('#favoritos');
    const listaFavoritos = util.seleccionar('#favoritos-lista');
    const plantilla = util.seleccionar('#plantilla-tarjeta');

    const categorias = catalogo.categoriasConProductos(config.categorias, estado.obtener().productos);

    /** Una sola etiqueta, la más importante para decidir: dos taparían la pieza en el celular. */
    function etiquetaDe(producto) {
      if (producto.disponibilidad === 'agotado') return 'agotado';
      if (producto.etiquetas.includes('oferta')) return 'oferta';
      if (producto.disponibilidad === 'a-pedido') return 'a pedido';
      return producto.etiquetas[0] || '';
    }

    function crearTarjeta(producto) {
      const nodo = plantilla.content.firstElementChild.cloneNode(true);
      const enlace = nodo.querySelector('[data-enlace]');
      const imagen = nodo.querySelector('[data-imagen]');
      const precioAntes = nodo.querySelector('[data-precio-antes]');
      const etiquetas = nodo.querySelector('[data-etiquetas]');

      enlace.href = Tienda.rutas.enlaceDeProducto(producto.id);
      imagen.src = util.rutaImagen(producto.imagenes[0], 'productos');
      imagen.alt = ''; // el nombre ya está escrito en el mismo enlace
      util.imagenConRespaldo(imagen);
      nodo.querySelector('[data-nombre]').textContent = producto.nombre;
      const inicial = catalogo.precioInicial(producto);
      nodo.querySelector('[data-precio]').textContent = (inicial.varia ? 'Desde ' : '') + formato.precio(inicial.precio);
      if (producto.precioAntes !== null) {
        precioAntes.textContent = formato.precio(producto.precioAntes);
        precioAntes.hidden = false;
        nodo.querySelector('[data-antes]').hidden = false;
      }
      const etiqueta = etiquetaDe(producto);
      if (etiqueta) etiquetas.appendChild(util.crear('span', etiqueta, 'etiqueta etiqueta--' + util.aClase(etiqueta)));
      if (producto.disponibilidad === 'agotado') nodo.classList.add('tarjeta--agotado');
      return nodo;
    }

    function pintarChips() {
      const todas = [{ id: 'todas', nombre: 'Todo', icono: '' }].concat(categorias);
      chips.replaceChildren(...todas.map((categoria) => {
        const boton = util.crear('button', categoria.icono ? categoria.icono + ' ' + categoria.nombre : categoria.nombre, 'chip');
        boton.type = 'button';
        boton.dataset.categoria = categoria.id;
        boton.setAttribute('aria-pressed', 'false');
        boton.addEventListener('click', () => estado.actualizar({ categoria: categoria.id }));
        return boton;
      }));
    }

    function pintarRejilla(actual) {
      const filtrados = catalogo.filtrar(actual.productos, { categoria: actual.categoria, busqueda: actual.busqueda, categorias });
      rejilla.replaceChildren(...filtrados.map(crearTarjeta));
      vacio.hidden = filtrados.length > 0;
      resumen.textContent = filtrados.length === 1 ? '1 pieza' : filtrados.length + ' piezas';
      chips.querySelectorAll('.chip').forEach((chip) => {
        chip.setAttribute('aria-pressed', String(chip.dataset.categoria === actual.categoria));
      });
    }

    function pintarFavoritos(productos) {
      const lista = catalogo.destacados(productos);
      seccionFavoritos.hidden = lista.length === 0;
      listaFavoritos.replaceChildren(...lista.map(crearTarjeta));
    }

    let temporizadorBusqueda = null;
    buscador.addEventListener('input', () => {
      clearTimeout(temporizadorBusqueda);
      temporizadorBusqueda = setTimeout(() => estado.actualizar({ busqueda: buscador.value }), 150);
    });

    util.seleccionar('#catalogo-limpiar').addEventListener('click', () => {
      clearTimeout(temporizadorBusqueda);
      buscador.value = '';
      estado.actualizar({ categoria: 'todas', busqueda: '' });
      buscador.focus();
    });

    pintarChips();
    pintarFavoritos(estado.obtener().productos);
    pintarRejilla(estado.obtener());

    estado.suscribir((actual, anterior) => {
      if (actual.categoria !== anterior.categoria || actual.busqueda !== anterior.busqueda || actual.productos !== anterior.productos) {
        pintarRejilla(actual);
      }
    });
  }

  Tienda.catalogoUi = { iniciar };
})(window.Tienda = window.Tienda || {});
