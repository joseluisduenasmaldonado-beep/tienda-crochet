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
    const plantilla = util.seleccionar('#plantilla-item-carrito');

    const notaDemostracion = util.seleccionar('#carrito-nota-demostracion');

    alerta.hidden = whatsapp.disponible;
    notaDemostracion.hidden = !whatsapp.esDemostracion;

    Tienda.dialogos.preparar(dialogo);

    function describirOpciones(opciones) {
      return Object.keys(opciones || {}).map((nombre) => nombre + ': ' + opciones[nombre]).join(' · ');
    }

    function crearItem(item) {
      const nodo = plantilla.content.firstElementChild.cloneNode(true);
      const imagen = nodo.querySelector('[data-imagen]');
      imagen.src = util.rutaImagen(item.imagen, 'productos');
      imagen.alt = item.nombre;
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
          estado.actualizar({ carrito: carrito.cambiarCantidad(estado.obtener().carrito, item.clave, nueva) });
        });
      });
      nodo.querySelector('[data-quitar]').addEventListener('click', () => {
        estado.actualizar({ carrito: carrito.quitar(estado.obtener().carrito, item.clave) });
      });
      return nodo;
    }

    function actualizarEnlace(actual) {
      const items = actual.carrito;
      if (!items.length || !whatsapp.disponible) {
        enlaceEnviar.removeAttribute('href');
        enlaceEnviar.setAttribute('aria-disabled', 'true');
        return;
      }
      const cliente = { nombre: formulario.elements.nombre.value, notas: formulario.elements.notas.value };
      whatsapp.conectar(enlaceEnviar, pedido.construirMensajePedido({ items, cliente, config, formato }));
      enlaceEnviar.removeAttribute('aria-disabled');
    }

    function pintarContador(cantidad, cantidadAnterior) {
      contador.textContent = String(cantidad);
      contador.hidden = cantidad === 0;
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
      lista.replaceChildren(...items.map(crearItem));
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
      if (!window.confirm('¿Quieres vaciar tu pedido?')) return;
      estado.actualizar({ carrito: carrito.vaciar(), pedidoEnviado: false });
      formulario.reset();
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
