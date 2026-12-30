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

    function crearGrupoOpcion(opcion, indice) {
      const grupo = util.crear('fieldset', null, 'opciones');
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
        etiqueta.appendChild(util.crear('span', valor));
        valores.appendChild(etiqueta);
      });
      grupo.appendChild(valores);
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
      precio.textContent = formato.precio(producto.precio);
      precioAntes.hidden = producto.precioAntes === null;
      precioAntes.textContent = producto.precioAntes === null ? '' : formato.precio(producto.precioAntes);
      descripcion.textContent = producto.descripcion;
      disponibilidad.textContent = catalogo.nombreDisponibilidad(producto.disponibilidad);
      disponibilidad.className = 'etiqueta etiqueta--' + producto.disponibilidad;
      pintarDetalles(producto);
      opcionesContenedor.replaceChildren(...producto.opciones.map(crearGrupoOpcion));
      cantidadInput.value = '1';

      const agotado = producto.disponibilidad === 'agotado';
      botonAgregar.disabled = agotado;
      botonAgregar.textContent = agotado ? 'Agotado por ahora' : 'Agregar al pedido';

      enlaceConsultar.hidden = !whatsapp.disponible;
      whatsapp.conectar(enlaceConsultar, Tienda.pedido.construirMensajeConsulta(producto, config));
      contenido.scrollTop = 0;
    }

    function leerSeleccion() {
      const seleccion = {};
      for (const opcion of productoActual.opciones) {
        const marcado = formulario.querySelector('input[data-opcion="' + CSS.escape(opcion.nombre) + '"]:checked');
        if (!marcado) return { error: 'Elige ' + opcion.nombre.toLowerCase() + ' antes de agregar' };
        seleccion[opcion.nombre] = marcado.value;
      }
      return { seleccion };
    }

    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      if (!productoActual || productoActual.disponibilidad === 'agotado') return;
      const resultado = leerSeleccion();
      if (resultado.error) {
        Tienda.aviso.mostrar(resultado.error);
        return;
      }
      const nombreAgregado = productoActual.nombre;
      const carrito = Tienda.carrito.agregar(estado.obtener().carrito, productoActual, resultado.seleccion, cantidadInput.value);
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
      });
    });
    cantidadInput.addEventListener('change', () => {
      const valor = Math.floor(Number(cantidadInput.value));
      cantidadInput.value = String(Number.isFinite(valor) ? Math.min(Tienda.carrito.CANTIDAD_MAXIMA, Math.max(1, valor)) : 1);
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
