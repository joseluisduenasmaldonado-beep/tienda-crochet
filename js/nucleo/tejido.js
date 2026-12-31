/**
 * Convierte un nombre en un patrón de crochet filet: una cuadrícula donde
 * cada casilla es un hueco (0) o un punto lleno (1), como los diagramas que
 * se siguen para tejer letras. Lógica pura: el dibujo lo hace ui/tejido-ui.js.
 */
(function (Tienda) {
  'use strict';

  const ALTO_LETRA = 7;
  const LETRAS_POR_RENGLON = 9;

  // Cada letra son 7 filas de casillas llenas (#) y huecos (.).
  const LETRAS = {
    A: '.###. #...# #...# ##### #...# #...# #...#',
    B: '####. #...# #...# ####. #...# #...# ####.',
    C: '.#### #.... #.... #.... #.... #.... .####',
    D: '####. #...# #...# #...# #...# #...# ####.',
    E: '##### #.... #.... ####. #.... #.... #####',
    F: '##### #.... #.... ####. #.... #.... #....',
    G: '.#### #.... #.... #.### #...# #...# .####',
    H: '#...# #...# #...# ##### #...# #...# #...#',
    I: '### .#. .#. .#. .#. .#. ###',
    J: '..### ...#. ...#. ...#. ...#. #..#. .##..',
    K: '#...# #..#. #.#.. ##... #.#.. #..#. #...#',
    L: '#.... #.... #.... #.... #.... #.... #####',
    M: '#...# ##.## #.#.# #.#.# #...# #...# #...#',
    N: '#...# ##..# ##..# #.#.# #..## #..## #...#',
    O: '.###. #...# #...# #...# #...# #...# .###.',
    P: '####. #...# #...# ####. #.... #.... #....',
    Q: '.###. #...# #...# #...# #.#.# #..#. .##.#',
    R: '####. #...# #...# ####. #.#.. #..#. #...#',
    S: '.#### #.... #.... .###. ....# ....# ####.',
    T: '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..',
    U: '#...# #...# #...# #...# #...# #...# .###.',
    V: '#...# #...# #...# #...# #...# .#.#. ..#..',
    W: '#...# #...# #...# #.#.# #.#.# ##.## #...#',
    X: '#...# #...# .#.#. ..#.. .#.#. #...# #...#',
    Y: '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..',
    Z: '##### ....# ...#. ..#.. .#... #.... #####',
    0: '.###. #...# #..## #.#.# ##..# #...# .###.',
    1: '.#. ##. .#. .#. .#. .#. ###',
    2: '.###. #...# ....# ..##. .#... #.... #####',
    3: '####. ....# ....# .###. ....# ....# ####.',
    4: '#..#. #..#. #..#. ##### ...#. ...#. ...#.',
    5: '##### #.... ####. ....# ....# #...# .###.',
    6: '.###. #.... #.... ####. #...# #...# .###.',
    7: '##### ....# ...#. ..#.. ..#.. ..#.. ..#..',
    8: '.###. #...# #...# .###. #...# #...# .###.',
    9: '.###. #...# #...# .#### ....# ....# .###.',
    '&': '.##.. #..#. #.#.. .#... #.#.# #..#. .##.#',
    '-': '... ... ... ### ... ... ...',
    '.': '. . . . . . #',
    ' ': '.. .. .. .. .. .. ..',
  };
  // Se tejen una fila por encima de la letra, con un hueco en medio.
  const TILDES = { '\u0301': '..##.', '\u0300': '.##..', '\u0303': '.###.', '\u0308': '.#.#.' };
  const ROMBO = ['..#..', '.###.', '##.##', '.###.', '..#..'];

  const aCasillas = (texto) => Array.from(texto, (c) => (c === '#' ? 1 : 0));
  const hueco = (ancho) => new Array(ancho).fill(0);

  const sePuedeTejer = (palabra) => Array.from(palabra.normalize('NFD')).some((signo) => LETRAS[signo]);

  /** Reparte las palabras en renglones; una palabra larga ocupa el suyo completo. */
  function repartir(nombre) {
    const palabras = String(nombre ?? '').toUpperCase().split(/\s+/).filter(sePuedeTejer);
    return palabras.reduce((renglones, palabra) => {
      const ultimo = renglones[renglones.length - 1];
      if (ultimo && (ultimo + ' ' + palabra).length <= LETRAS_POR_RENGLON) renglones[renglones.length - 1] = ultimo + ' ' + palabra;
      else renglones.push(palabra);
      return renglones;
    }, []);
  }

  /** Un renglón de letras: 7 filas, o 9 si alguna lleva tilde. */
  function tejerRenglon(texto) {
    const letras = [];
    Array.from(texto.normalize('NFD')).forEach((signo) => {
      if (LETRAS[signo]) letras.push({ filas: LETRAS[signo].split(' '), tilde: '' });
      else if (TILDES[signo] && letras.length) letras[letras.length - 1].tilde = TILDES[signo];
    });
    if (!letras.length) return [];
    const filas = Array.from({ length: ALTO_LETRA }, (_, f) => letras.map((l) => l.filas[f]).join('.'));
    if (letras.some((l) => l.tilde)) {
      const encima = letras.map((l) => {
        const ancho = l.filas[0].length;
        const sobra = Math.max(0, Math.floor((5 - ancho) / 2));
        return (l.tilde || '.....').slice(sobra, sobra + ancho).padEnd(ancho, '.');
      }).join('.');
      filas.unshift(encima, '.'.repeat(encima.length));
    }
    return filas.map(aCasillas);
  }

  function centrar(fila, ancho) {
    const izquierda = Math.floor((ancho - fila.length) / 2);
    return hueco(izquierda).concat(fila, hueco(ancho - fila.length - izquierda));
  }

  /** Cenefa de rombos que cabe completa y centrada en el ancho dado. */
  function cenefa(ancho) {
    const cuantos = Math.floor((ancho - 1) / 6);
    return ROMBO.map((fila) => centrar(aCasillas(new Array(cuantos).fill(fila).join('.')), ancho));
  }

  /**
   * Patrón completo del tapiz: orilla, cenefa, nombre, cenefa y orilla.
   * Devuelve { ancho, alto, filas } con filas de 0 y 1, de arriba hacia abajo.
   */
  function tejer(nombre) {
    const renglones = repartir(nombre).map(tejerRenglon).filter((r) => r.length);
    const masLargo = Math.max(23, ...renglones.map((r) => r[0].length));
    const ancho = masLargo + 6 + ((masLargo + 1) % 2); // impar: así todo queda centrado
    const orilla = Array.from({ length: ancho }, (_, i) => (i % 2 === 1 ? 1 : 0));
    const vacia = hueco(ancho);
    const filas = [vacia, orilla, vacia, ...cenefa(ancho), vacia, vacia];
    renglones.forEach((renglon) => {
      renglon.forEach((fila) => filas.push(centrar(fila, ancho)));
      filas.push(vacia, vacia);
    });
    filas.push(...cenefa(ancho), vacia, orilla, vacia);
    return { ancho, alto: filas.length, filas };
  }

  Tienda.tejido = { repartir, tejer };
})(window.Tienda = window.Tienda || {});
