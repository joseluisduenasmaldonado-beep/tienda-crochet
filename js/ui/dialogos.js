/**
 * Manejo uniforme de los <dialog>: cierre con ✕, con Esc y tocando fuera,
 * y bloqueo del scroll de fondo mientras están abiertos.
 */
(function (Tienda) {
  'use strict';

  function preparar(dialogo, opciones) {
    const alCerrar = opciones && opciones.alCerrar;

    // Un clic sobre el propio <dialog> (y no sobre su contenido) es un clic en el fondo.
    dialogo.addEventListener('click', (evento) => {
      if (evento.target === dialogo) cerrar(dialogo);
    });
    dialogo.querySelectorAll('[data-cerrar]').forEach((boton) => {
      boton.addEventListener('click', () => cerrar(dialogo));
    });
    dialogo.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('sin-scroll');
      if (typeof alCerrar === 'function') alCerrar();
    });
  }

  function abrir(dialogo) {
    if (dialogo.open) return;
    document.body.classList.add('sin-scroll');
    dialogo.showModal();
  }

  function cerrar(dialogo) {
    if (dialogo.open) dialogo.close();
  }

  Tienda.dialogos = { preparar, abrir, cerrar };
})(window.Tienda = window.Tienda || {});
