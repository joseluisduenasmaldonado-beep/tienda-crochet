/**
 * Dibuja en SVG el patrón de Tienda.tejido como un tapiz de crochet filet
 * colgado de una vara: la malla abierta es la cadeneta y cada casilla llena
 * son varetas juntas. Las filas aparecen de abajo hacia arriba, el orden en
 * que se teje.
 */
(function (Tienda) {
  'use strict';

  const SVG = 'http://www.w3.org/2000/svg';
  const LADO = 10;
  const ARRIBA = 16; // espacio para la vara
  const ABAJO = 9;   // espacio para las ondas de la orilla

  function nodo(etiqueta, atributos) {
    const elemento = document.createElementNS(SVG, etiqueta);
    Object.keys(atributos).forEach((clave) => elemento.setAttribute(clave, atributos[clave]));
    return elemento;
  }

  function malla(fila, y) {
    const postes = fila.map((_, c) => 'M' + c * LADO + ' ' + y + 'v' + LADO).join('');
    return postes + 'M' + fila.length * LADO + ' ' + y + 'v' + LADO + 'M0 ' + y + 'h' + fila.length * LADO;
  }

  function varetas(fila, y) {
    return fila.map((lleno, c) => {
      if (!lleno) return '';
      const x = c * LADO;
      return [2, 5, 8].map((d) => 'M' + (x + d) + ' ' + (y + 0.8) + 'l' + (d === 5 ? 0.5 : -0.4) + ' ' + (LADO - 1.4)).join('');
    }).join('');
  }

  function dibujar(patron) {
    const ancho = patron.ancho * LADO;
    const alto = patron.alto * LADO;
    const svg = nodo('svg', {
      class: 'tejido',
      viewBox: [-12, -ARRIBA, ancho + 24, alto + ARRIBA + ABAJO].join(' '),
      'aria-hidden': 'true',
    });

    patron.filas.forEach((fila, f) => {
      const y = f * LADO;
      const grupo = nodo('g', { class: 'tejido__fila' });
      grupo.style.setProperty('--orden', String(patron.alto - f));
      grupo.appendChild(nodo('path', { class: 'tejido__malla', d: malla(fila, y) }));
      const llenas = varetas(fila, y);
      if (llenas) grupo.appendChild(nodo('path', { class: 'tejido__vareta', d: llenas }));
      svg.appendChild(grupo);
    });

    const ondas = patron.filas[0].map((_, c) => (c % 2 ? '' : 'M' + c * LADO + ' ' + alto + 'q' + LADO / 2 + ' 13 ' + LADO + ' 0')).join('');
    svg.appendChild(nodo('path', { class: 'tejido__malla', d: 'M0 ' + alto + 'h' + ancho + ondas }));

    const lazos = patron.filas[0].map((_, c) => (c % 3 === 1 ? 'M' + (c * LADO + 5) + ' 0v-12' : '')).join('');
    svg.appendChild(nodo('path', { class: 'tejido__lazo', d: lazos }));
    svg.appendChild(nodo('path', { class: 'tejido__vara', d: 'M-8 -9H' + (ancho + 8) }));
    return svg;
  }

  Tienda.tejidoUi = { dibujar };
})(window.Tienda = window.Tienda || {});
