/**
 * Carrito ("Tu pedido"): lista de ítems con cantidades, nombre y notas del
 * cliente, total y botón que abre WhatsApp con el pedido ya escrito
 * (o lo muestra en pantalla si la tienda está en modo demostración).
 *
 * El botón de envío es un enlace <a> cuyo href se recalcula en cada cambio:
 * así el clic es una navegación nativa y ningún navegador móvil lo bloquea
 * como ventana emergente.
 */
(function (Tienda) {
  'use strict';

  function iniciar(dependencias) {
    const estado = dependencias.estado;
    const config = dependencias.config;
    const formato = dependencias.formato;
    const util = Tienda.util;
    const carrito = Tienda.carrito;
    const pedido = Tienda.pedido;
    const whatsapp = dependencias.whatsapp;

    const dialogo = util.seleccionar('#dialogo-carrito');
    const lista = util.seleccionar('#carrito-lista');
    const vacio = util.seleccionar('#carrito-vacio');
    const alerta = util.seleccionar('#carrito-alerta');
    const formulario = util.seleccionar('#carrito-formulario');
    const total = util.seleccionar('#carrito-total');
    const enlaceEnviar = util.seleccionar('#carrito-enviar');
    const cajaEnviado = util.seleccionar('#carrito-enviado');
    const botonYaEnvie = util.seleccionar('#carrito-ya-envie');
    const botonVaciar = util.seleccionar('#carrito-vaciar');
    const contador = util.seleccionar('#carrito-contador');
    const botonCarrito = util.seleccionar('#boton-carrito');
    const titulo = util.seleccionar('#carrito-titulo');
    const plantilla = util.seleccionar('#plantilla-item-carrito');
    const notaDemostracion = util.seleccionar('#carrito-nota-demostracion');

    alerta.hidden = whatsapp.disponible;
    notaDemostracion.hidden = !whatsapp.esDemostracion;

    Tienda.dialogos.preparar(dialogo, { alCerrar: dependencias.alCerrar });

    /** Aplica el cambio y ofrece deshacerlo, en vez de preguntar antes. */
    function cambiarConDeshacer(nuevo, texto, alDeshacer) {
      const anteriores = estado.obtener().carrito;
      estado.actualizar({ carrito: nuevo });
      Tienda.aviso.mostrar(texto, {
        duracion: 7000,
        accion: {
          texto: 'Deshacer',
          alHacerClic: () => {
            estado.actualizar({ carrito: carrito.restaurar(estado.obtener().carrito, anteriores) });
            if (alDeshacer) alDeshacer();
            if (dialogo.open) titulo.focus();
          },
        },
      });
    }

    function quitarItem(item) {
      cambiarConDeshacer(carrito.quitar(estado.obtener().carrito, item.clave), 'Quitaste ' + item.nombre);
    }

    // Al repintar la lista se pierde el botón que tenía el foco: se busca su equivalente.
    function recordarFoco() {
      const activo = document.activeElement;
      const fila = activo && activo.closest('#carrito-lista > li');
      if (!fila) return null;
      return {
        clave: fila.dataset.clave,
        posicion: Array.from(lista.children).indexOf(fila),
        boton: activo.matches('[data-quitar]') ? '[data-quitar]' : '[data-cantidad="' + activo.dataset.cantidad + '"]',
      };
    }

    function devolverFoco(foco) {
      if (!foco) return;
      const filas = Array.from(lista.children);
      const misma = filas.find((fila) => fila.dataset.clave === foco.clave);
      const vecina = filas[Math.min(foco.posicion, filas.length - 1)];
      const destino = misma ? misma.querySelector(foco.boton) : (vecina ? vecina.querySelector('[data-quitar]') : vacio.querySelector('button'));
      destino.focus({ preventScroll: true });
    }

    function describirOpciones(opciones) {
      return Object.keys(opciones || {}).map((nombre) => nombre + ': ' + opciones[nombre]).join(' · ');
    }

    function crearItem(item) {
      const nodo = plantilla.content.firstElementChild.cloneNode(true);
      nodo.dataset.clave = item.clave;
      const imagen = nodo.querySelector('[data-imagen]');
      imagen.src = util.rutaImagen(item.imagen, 'productos');
      imagen.alt = '';
      util.imagenConRespaldo(imagen);
      nodo.querySelector('[data-nombre]').textContent = item.nombre;
      nodo.querySelector('[data-opciones]').textContent = describirOpciones(item.opciones);
      const conPrecio = item.precio !== null && Number.isFinite(Number(item.precio));
      nodo.querySelector('[data-precio]').textContent = conPrecio
        ? formato.precio(Number(item.precio) * item.cantidad) + (item.cantidad > 1 ? ' (' + formato.precio(item.precio) + ' c/u)' : '')
        : formato.TEXTO_SIN_PRECIO;
      nodo.querySelector('[data-cantidad-valor]').textContent = String(item.cantidad);
      nodo.querySelectorAll('[data-cantidad]').forEach((boton) => {
        boton.addEventListener('click', () => {
          const nueva = item.cantidad + Number(boton.dataset.cantidad);
          if (nueva < 1) { quitarItem(item); return; }
          estado.actualizar({ carrito: carrito.cambiarCantidad(estado.obtener().carrito, item.clave, nueva) });
        });
      });
      nodo.querySelector('[data-quitar]').addEventListener('click', () => quitarItem(item));
      nodo.querySelectorAll('button').forEach((boton) => {
        boton.setAttribute('aria-label', (boton.getAttribute('aria-label') || boton.textContent) + ': ' + item.nombre);
      });
      return nodo;
    }

    function datosCliente() {
      const campos = formulario.elements;
      return { nombre: campos.nombre.value, ciudad: campos.ciudad.value, notas: campos.notas.value };
    }

    function actualizarEnlace(actual) {
      const items = actual.carrito;
      if (!items.length || !whatsapp.disponible) {
        enlaceEnviar.removeAttribute('href');
        enlaceEnviar.setAttribute('aria-disabled', 'true');
        return;
      }
      const cliente = datosCliente();
      whatsapp.conectar(enlaceEnviar, pedido.construirMensajePedido({ items, cliente, config, formato }));
      enlaceEnviar.removeAttribute('aria-disabled');
    }

    function pintarContador(cantidad, cantidadAnterior) {
      contador.textContent = String(cantidad);
      contador.hidden = cantidad === 0;
      botonCarrito.setAttribute('aria-label', 'Ver mi pedido' + (cantidad ? ', ' + cantidad + (cantidad === 1 ? ' pieza' : ' piezas') : ', vacío'));
      if (cantidad > cantidadAnterior) {
        botonCarrito.classList.remove('boton-carrito--pulso');
        void botonCarrito.offsetWidth;
        botonCarrito.classList.add('boton-carrito--pulso');
      }
    }

    function pintar(actual, anterior) {
      const items = actual.carrito;
      pintarContador(carrito.cantidadTotal(items), anterior ? carrito.cantidadTotal(anterior.carrito) : 0);
      vacio.hidden = items.length > 0;
      formulario.hidden = items.length === 0;
      const foco = recordarFoco();
      lista.replaceChildren(...items.map(crearItem));
      devolverFoco(foco);
      total.textContent = formato.precio(carrito.total(items)) + (carrito.tienePreciosPorConfirmar(items) ? ' + por confirmar' : '');
      cajaEnviado.hidden = !actual.pedidoEnviado;
      actualizarEnlace(actual);
    }

    formulario.addEventListener('input', () => actualizarEnlace(estado.obtener()));
    formulario.addEventListener('submit', (evento) => evento.preventDefault());

    enlaceEnviar.addEventListener('click', (evento) => {
      if (enlaceEnviar.getAttribute('aria-disabled') === 'true') {
        evento.preventDefault();
        return;
      }
      if (!whatsapp.esDemostracion) estado.actualizar({ pedidoEnviado: true });
    });

    botonYaEnvie.addEventListener('click', () => {
      estado.actualizar({ carrito: carrito.vaciar(), pedidoEnviado: false });
      formulario.reset();
      Tienda.dialogos.cerrar(dialogo);
      Tienda.aviso.mostrar('¡Gracias por tu pedido! Te respondo por WhatsApp 🧶', { duracion: 3500 });
    });

    botonVaciar.addEventListener('click', () => {
      const escrito = datosCliente();
      cambiarConDeshacer(carrito.vaciar(), 'Vaciaste el pedido', () => {
        Object.keys(escrito).forEach((campo) => {
          if (!formulario.elements[campo].value) formulario.elements[campo].value = escrito[campo];
        });
        actualizarEnlace(estado.obtener());
      });
      estado.actualizar({ pedidoEnviado: false });
      formulario.reset();
      vacio.querySelector('button').focus();
    });

    pintar(estado.obtener(), null);
    estado.suscribir((actual, anterior) => {
      if (actual.carrito !== anterior.carrito || actual.pedidoEnviado !== anterior.pedidoEnviado) pintar(actual, anterior);
    });

    return {
      abrir() {
        Tienda.dialogos.abrir(dialogo);
      },
      cerrar() {
        Tienda.dialogos.cerrar(dialogo);
      },
    };
  }

  Tienda.carritoUi = { iniciar };
})(window.Tienda = window.Tienda || {});
