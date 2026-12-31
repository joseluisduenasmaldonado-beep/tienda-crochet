/**
 * Menú de secciones en el celular y botón flotante de WhatsApp, que espera
 * a que "Escríbeme" salga de la pantalla para no repetirlo y, en pantallas
 * angostas, se aparta mientras pasa el catálogo para no tapar precios.
 */
(function (Tienda) {
  'use strict';

  function prepararMenu() {
    const boton = Tienda.util.seleccionar('#boton-menu');
    const menu = Tienda.util.seleccionar('#navegacion');

    function alternar(abierto) {
      menu.classList.toggle('navegacion--abierta', abierto);
      boton.setAttribute('aria-expanded', String(abierto));
    }
    const estaAbierto = () => boton.getAttribute('aria-expanded') === 'true';

    boton.addEventListener('click', () => alternar(!estaAbierto()));
    menu.addEventListener('click', (evento) => { if (evento.target.closest('a')) alternar(false); });
    document.addEventListener('click', (evento) => {
      if (estaAbierto() && !boton.contains(evento.target) && !menu.contains(evento.target)) alternar(false);
    });
    document.addEventListener('keydown', (evento) => {
      if (evento.key !== 'Escape' || !estaAbierto()) return;
      alternar(false);
      boton.focus();
    });
  }

  function prepararFlotante() {
    const flotante = Tienda.util.seleccionar('#whatsapp-flotante');
    const botonPortada = Tienda.util.seleccionar('#enlace-whatsapp-portada');
    new IntersectionObserver(([entrada]) => {
      flotante.classList.toggle('whatsapp-flotante--en-espera', entrada.isIntersecting);
    }).observe(botonPortada);
    // Solo cuenta la franja de abajo, que es donde flota el botón.
    new IntersectionObserver(([entrada]) => {
      flotante.classList.toggle('whatsapp-flotante--sobre-catalogo', entrada.isIntersecting);
    }, { rootMargin: '-85% 0px 0px 0px' }).observe(Tienda.util.seleccionar('#catalogo'));
  }

  function iniciar() {
    prepararMenu();
    prepararFlotante();
  }

  Tienda.cabecera = { iniciar };
})(window.Tienda = window.Tienda || {});
