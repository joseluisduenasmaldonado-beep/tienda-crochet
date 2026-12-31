/**
 * Detalle de producto: galería con miniaturas, opciones (color, talla…)
 * como pastillas (al elegir un color se muestra su foto, si la tiene), selector de cantidad, "Agregar al pedido" y
 * "Preguntar por WhatsApp".
 */
(function (Tienda) {
  'use strict';

  function iniciar(dependencias) {
    const estado = dependencias.estado;
    const config = dependencias.config;
    const formato = dependencias.formato;
    const alCerrar = dependencias.alCerrar;
    const alVerPedido = dependencias.alVerPedido;
    const util = Tienda.util;
    const catalogo = Tienda.catalogo;
    const whatsapp = dependencias.whatsapp;

    const dialogo = util.seleccionar('#dialogo-producto');
    const contenido = util.seleccionar('.dialogo__contenido', dialogo);
    const imagenPrincipal = util.seleccionar('#producto-imagen');
    const miniaturas = util.seleccionar('#producto-miniaturas');
    const nombre = util.seleccionar('#producto-nombre');
    const precio = util.seleccionar('#producto-precio');
    const precioAntes = util.seleccionar('#producto-precio-antes');
    const descripcion = util.seleccionar('#producto-descripcion');
    const detalles = util.seleccionar('#producto-detalles');
    const disponibilidad = util.seleccionar('#producto-disponibilidad');
    const opcionesContenedor = util.seleccionar('#producto-opciones');
    const formulario = util.seleccionar('#producto-formulario');
    const subtotal = util.seleccionar('#producto-subtotal');
    const cantidadInput = util.seleccionar('#producto-cantidad');
    const botonAgregar = util.seleccionar('#producto-agregar');
    const enlaceConsultar = util.seleccionar('#producto-consultar');

    let productoActual = null;

    util.imagenConRespaldo(imagenPrincipal);
    Tienda.dialogos.preparar(dialogo, {
      alCerrar: () => {
        productoActual = null;
        if (typeof alCerrar === 'function') alCerrar();
      },
    });

    function mostrarImagen(archivo, boton) {
      imagenPrincipal.dataset.respaldo = '';
      imagenPrincipal.src = util.rutaImagen(archivo, 'productos');
      miniaturas.querySelectorAll('.producto__miniatura').forEach((m) => m.removeAttribute('aria-current'));
      if (boton) boton.setAttribute('aria-current', 'true');
    }

    function pintarGaleria(producto) {
      const imagenes = producto.imagenes.length ? producto.imagenes : [''];
      imagenPrincipal.alt = producto.nombre;
      const botones = imagenes.length > 1 ? imagenes.map((archivo, indice) => {
        const boton = util.crear('button', null, 'producto__miniatura');
        boton.type = 'button';
        boton.setAttribute('aria-label', 'Foto ' + (indice + 1) + ' de ' + imagenes.length);
        const mini = util.crear('img');
        mini.src = util.rutaImagen(archivo, 'productos');
        mini.alt = '';
        mini.loading = 'lazy';
        util.imagenConRespaldo(mini);
        boton.appendChild(mini);
        boton.addEventListener('click', () => mostrarImagen(archivo, boton));
        return boton;
      }) : [];
      miniaturas.replaceChildren(...botones);
      mostrarImagen(imagenes[0], botones[0]);
    }

    function mostrarFotoDeValor(archivo, valor) {
      mostrarImagen(archivo);
      imagenPrincipal.alt = productoActual.nombre + ', ' + valor;
    }

    function crearGuia(lineas) {
      const guia = util.crear('details', null, 'opciones__guia');
      guia.appendChild(util.crear('summary', 'Guía de medidas'));
      const lista = util.crear('ul');
      lista.append(...lineas.map((linea) => util.crear('li', linea)));
      guia.appendChild(lista);
      return guia;
    }

    function crearGrupoOpcion(opcion, indice) {
      const grupo = util.crear('fieldset', null, 'opciones');
      grupo.dataset.opcion = opcion.nombre;
      grupo.appendChild(util.crear('legend', opcion.nombre));
      const valores = util.crear('div', null, 'opciones__valores');
      opcion.valores.forEach((valor) => {
        const etiqueta = util.crear('label', null, 'opciones__pastilla');
        const entrada = util.crear('input');
        entrada.type = 'radio';
        entrada.name = 'opcion-' + indice;
        entrada.value = valor;
        entrada.dataset.opcion = opcion.nombre;
        if (opcion.fotos[valor]) entrada.addEventListener('change', () => mostrarFotoDeValor(opcion.fotos[valor], valor));
        etiqueta.appendChild(entrada);
        const pastilla = util.crear('span', null, 'opciones__valor');
        if (opcion.tonos[valor]) {
          const tono = util.crear('span', null, 'opciones__tono');
          tono.style.backgroundColor = opcion.tonos[valor];
          pastilla.appendChild(tono);
        }
        pastilla.append(valor);
        etiqueta.appendChild(pastilla);
        valores.appendChild(etiqueta);
      });
      grupo.appendChild(valores);
      const error = util.crear('p', null, 'opciones__error');
      error.setAttribute('role', 'alert');
      grupo.appendChild(error);
      if (opcion.guia.length) grupo.appendChild(crearGuia(opcion.guia));
      return grupo;
    }

    function pintarDetalles(producto) {
      const filas = [
        ['Tiempo de elaboración', producto.tiempoElaboracion],
        ['Medidas', producto.medidas],
        ['Materiales', producto.materiales],
      ].filter((fila) => fila[1]);
      detalles.replaceChildren(...filas.flatMap((fila) => [util.crear('dt', fila[0]), util.crear('dd', fila[1])]));
      detalles.hidden = filas.length === 0;
    }

    function pintar(producto) {
      productoActual = producto;
      pintarGaleria(producto);
      nombre.textContent = producto.nombre;
      descripcion.textContent = producto.descripcion;
      disponibilidad.textContent = catalogo.nombreDisponibilidad(producto.disponibilidad);
      disponibilidad.className = 'etiqueta etiqueta--' + producto.disponibilidad;
      pintarDetalles(producto);
      opcionesContenedor.replaceChildren(...producto.opciones.map(crearGrupoOpcion));
      cantidadInput.value = '1';
      pintarPrecio();

      const agotado = producto.disponibilidad === 'agotado';
      botonAgregar.disabled = agotado;
      botonAgregar.textContent = agotado ? 'Agotado por ahora' : 'Agregar al pedido';

      enlaceConsultar.hidden = !whatsapp.disponible;
      whatsapp.conectar(enlaceConsultar, Tienda.pedido.construirMensajeConsulta(producto, config));
      contenido.scrollTop = 0;
    }

    function leerSeleccion() {
      const seleccion = {};
      formulario.querySelectorAll('input[data-opcion]:checked').forEach((marcado) => {
        seleccion[marcado.dataset.opcion] = marcado.value;
      });
      return seleccion;
    }

    /** Precio de la pieza y subtotal de la barra, según lo elegido y la cantidad. */
    function pintarPrecio() {
      const seleccion = leerSeleccion();
      const inicial = catalogo.precioInicial(productoActual);
      const conPrecios = productoActual.opciones.find((o) => Object.keys(o.precios).length);
      const porElegir = inicial.varia && !seleccion[conPrecios.nombre];
      const actual = porElegir ? inicial.precio : catalogo.precioDeSeleccion(productoActual, seleccion);
      const desde = porElegir ? 'Desde ' : '';
      const antes = productoActual.precioAntes;
      precio.textContent = desde + formato.precio(actual);
      precioAntes.hidden = antes === null || antes <= actual;
      precioAntes.textContent = precioAntes.hidden ? '' : formato.precio(antes);
      subtotal.textContent = desde + formato.precio(actual === null ? null : actual * (Number(cantidadInput.value) || 1));
    }

    /** Señala cada opción sin elegir junto a su grupo y lleva allí el foco. */
    function senalarFaltantes(seleccion) {
      const grupos = Array.from(opcionesContenedor.children).filter((grupo) => !seleccion[grupo.dataset.opcion]);
      grupos.forEach((grupo) => {
        grupo.classList.add('opciones--falta');
        grupo.querySelector('.opciones__error').textContent = 'Elige ' + grupo.dataset.opcion.toLowerCase() + ' para agregar la pieza.';
      });
      if (!grupos.length) return false;
      grupos[0].querySelector('input').focus({ preventScroll: true });
      grupos[0].scrollIntoView({ block: 'start' });
      return true;
    }

    cantidadInput.addEventListener('change', () => {
      const valor = Math.floor(Number(cantidadInput.value));
      cantidadInput.value = String(Number.isFinite(valor) ? Math.min(Tienda.carrito.CANTIDAD_MAXIMA, Math.max(1, valor)) : 1);
    });
    formulario.addEventListener('change', (evento) => {
      const grupo = evento.target.closest('.opciones');
      if (grupo) {
        grupo.classList.remove('opciones--falta');
        grupo.querySelector('.opciones__error').textContent = '';
      }
      pintarPrecio();
    });

    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      if (!productoActual || productoActual.disponibilidad === 'agotado') return;
      const seleccion = leerSeleccion();
      if (senalarFaltantes(seleccion)) return;
      const nombreAgregado = productoActual.nombre;
      const carrito = Tienda.carrito.agregar(estado.obtener().carrito, productoActual, seleccion, cantidadInput.value);
      estado.actualizar({ carrito, pedidoEnviado: false });
      Tienda.dialogos.cerrar(dialogo);
      Tienda.aviso.mostrar(nombreAgregado + ' agregado a tu pedido', {
        accion: { texto: 'Ver pedido', alHacerClic: alVerPedido },
      });
    });

    dialogo.querySelectorAll('[data-cantidad]').forEach((boton) => {
      boton.addEventListener('click', () => {
        const actual = Number(cantidadInput.value) || 1;
        const nueva = actual + Number(boton.dataset.cantidad);
        cantidadInput.value = String(Math.min(Tienda.carrito.CANTIDAD_MAXIMA, Math.max(1, nueva)));
        pintarPrecio();
      });
    });

    return {
      abrir(id) {
        const producto = catalogo.buscarPorId(estado.obtener().productos, id);
        if (!producto) {
          Tienda.aviso.mostrar('Esa pieza ya no está en el catálogo');
          if (typeof alCerrar === 'function') alCerrar();
          return;
        }
        pintar(producto);
        Tienda.dialogos.abrir(dialogo);
      },
      cerrar() {
        Tienda.dialogos.cerrar(dialogo);
      },
    };
  }

  Tienda.productoUi = { iniciar };
})(window.Tienda = window.Tienda || {});
