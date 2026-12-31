/**
 * Aviso emergente ("toast") con acción opcional, por ejemplo "Ver pedido".
 * Con un diálogo abierto se muestra dentro de él: lo que queda fuera de un
 * <dialog> modal está tapado y no se puede tocar.
 */
(function (Tienda) {
  'use strict';

  let temporizador = null;

  function ubicar(aviso) {
    const dialogo = Tienda.dialogos.superior();
    const destino = dialogo || document.body;
    if (aviso.parentElement !== destino) destino.appendChild(aviso);
    if (dialogo) dialogo.addEventListener('close', () => document.body.appendChild(aviso), { once: true });
  }

  function mostrar(texto, opciones) {
    const aviso = document.getElementById('aviso');
    if (!aviso) return;
    const accion = opciones && opciones.accion;
    const duracion = (opciones && opciones.duracion) || 2800;

    ubicar(aviso);
    aviso.replaceChildren(Tienda.util.crear('span', texto));
    if (accion && accion.texto && typeof accion.alHacerClic === 'function') {
      const boton = Tienda.util.crear('button', accion.texto);
      boton.type = 'button';
      boton.addEventListener('click', () => {
        ocultar();
        accion.alHacerClic();
      });
      aviso.appendChild(boton);
    }

    aviso.hidden = false;
    // Forzar reflow para que la transición de entrada se vea aunque el aviso ya estuviera visible.
    void aviso.offsetWidth;
    aviso.classList.add('aviso--visible');
    clearTimeout(temporizador);
    temporizador = setTimeout(ocultar, duracion);
  }

  function ocultar() {
    const aviso = document.getElementById('aviso');
    if (!aviso) return;
    clearTimeout(temporizador);
    aviso.classList.remove('aviso--visible');
    temporizador = setTimeout(() => { aviso.hidden = true; }, 220);
  }

  Tienda.aviso = { mostrar, ocultar };
})(window.Tienda = window.Tienda || {});
