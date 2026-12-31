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

  const orden = [];

  /** El diálogo abierto que está encima de los demás, o null. */
  function superior() {
    return orden.filter((d) => d.open).pop() || null;
  }

  function abrir(dialogo) {
    if (dialogo.open) return;
    if (orden.includes(dialogo)) orden.splice(orden.indexOf(dialogo), 1);
    orden.push(dialogo);
    document.body.classList.add('sin-scroll');
    dialogo.showModal();
  }

  function cerrar(dialogo) {
    if (dialogo.open) dialogo.close();
  }

  Tienda.dialogos = { preparar, abrir, cerrar, superior };
})(window.Tienda = window.Tienda || {});
