/**
 * Botones de WhatsApp. En una tienda real cada botón es un enlace wa.me con
 * el mensaje ya escrito. Con config.js → demostracion.activa, el mensaje se
 * muestra en pantalla y no sale de la página.
 */
(function (Tienda) {
  'use strict';

  function iniciar(dependencias) {
    const config = dependencias.config;
    const util = Tienda.util;
    const pedido = Tienda.pedido;

    const numero = config.whatsapp && config.whatsapp.numero;
    const esDemostracion = Boolean(config.demostracion && config.demostracion.activa === true);
    const disponible = esDemostracion || pedido.numeroValido(numero);

    const dialogo = util.seleccionar('#dialogo-mensaje');
    const globo = util.seleccionar('#mensaje-texto');
    const mensajes = new Map();
    Tienda.dialogos.preparar(dialogo);

    const ETIQUETAS = { negrita: 'strong', cursiva: 'em' };

    function mostrar(mensaje) {
      globo.replaceChildren(...pedido.partirFormato(mensaje).map((trozo) => (
        trozo.estilo ? util.crear(ETIQUETAS[trozo.estilo], trozo.texto) : document.createTextNode(trozo.texto)
      )));
      Tienda.dialogos.abrir(dialogo);
    }

    function prepararBoton(enlace) {
      const activar = (evento) => {
        evento.preventDefault();
        if (enlace.getAttribute('aria-disabled') !== 'true') mostrar(mensajes.get(enlace));
      };
      enlace.setAttribute('role', 'button');
      enlace.removeAttribute('target');
      enlace.addEventListener('click', activar);
      // Un botón también responde a la barra espaciadora; un enlace no.
      enlace.addEventListener('keydown', (evento) => { if (evento.key === ' ') activar(evento); });
    }

    /** Asocia un mensaje a un enlace. Se puede llamar de nuevo cuando el mensaje cambie. */
    function conectar(enlace, mensaje) {
      if (!disponible) return;
      if (!esDemostracion) {
        enlace.href = pedido.enlaceWhatsApp(numero, mensaje);
        return;
      }
      if (!mensajes.has(enlace)) prepararBoton(enlace);
      mensajes.set(enlace, mensaje);
      enlace.href = '#';
    }

    function cerrar() {
      Tienda.dialogos.cerrar(dialogo);
    }

    return { disponible, esDemostracion, conectar, cerrar };
  }

  Tienda.whatsapp = { iniciar };
})(window.Tienda = window.Tienda || {});
