/**
 * Dibuja las piezas de muestra de la tienda (imagenes/productos/*.svg), el
 * taller de "Sobre mí", el logo y el marcador "sin foto".
 *
 * Todo se arma con tres puntadas: el punto bajo (una V), la vareta (una barra
 * alta) y el cuadro de la abuela. Cada pieza recibe el color del hilo, así que
 * un color nuevo es una línea más en PIEZAS.
 *
 * Uso:  npm run ilustraciones
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export const HILOS = {
  beige: '#d9bf97', 'rosa-palo': '#e09aa5', 'verde-salvia': '#8fae8b', terracota: '#c2603f',
  crema: '#efe1c3', mostaza: '#dfa32b', gris: '#969da6', vino: '#7f2743',
  camel: '#bd8a52', 'verde-oliva': '#727a3f', 'gris-perla': '#c3c8cf',
  rojo: '#c8393b', azul: '#3b6ea8', verde: '#4c8c57', amarillo: '#efc13a',
};
const MARCA = { malva: '#96586f', mantequilla: '#f0cf94', crema: '#fdf3e4', tinta: '#2b1b2c' };

/* ---------------------------------------------------------------- color */

function mezclar(a, b, parte) {
  const canal = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2]
    .map((i) => Math.round(canal(a, i) * (1 - parte) + canal(b, i) * parte).toString(16).padStart(2, '0'))
    .join('');
}
const sombra = (color, parte = 0.28) => mezclar(color, '#2b1b2c', parte);
const luz = (color, parte = 0.3) => mezclar(color, '#ffffff', parte);

/* ------------------------------------------------------------- puntadas */

const n = (valor) => Math.round(valor * 10) / 10;

/** Punto bajo: filas de V, como se ve el tejido apretado de un amigurumi. */
function puntoBajo(id, color, ancho = 26) {
  const alto = ancho * 0.78;
  const hoja = (x, giro, tono) => `<ellipse cx="${n(x)}" cy="${n(alto / 2)}" rx="${n(ancho * 0.17)}" ry="${n(alto * 0.62)}" transform="rotate(${giro} ${n(x)} ${n(alto / 2)})" fill="${tono}"/>`;
  return `<pattern id="${id}" width="${n(ancho)}" height="${n(alto)}" patternUnits="userSpaceOnUse">`
    + `<rect width="${n(ancho)}" height="${n(alto)}" fill="${sombra(color)}"/>`
    + hoja(ancho * 0.27, -24, color) + hoja(ancho * 0.73, 24, luz(color, 0.14)) + '</pattern>';
}

/** Elástico: columnas verticales en relieve. */
function elastico(id, color, ancho = 34) {
  return `<pattern id="${id}" width="${ancho}" height="18" patternUnits="userSpaceOnUse">`
    + `<rect width="${ancho}" height="18" fill="${sombra(color, 0.34)}"/>`
    + `<rect x="4" width="${ancho - 10}" height="18" fill="${color}"/>`
    + `<path d="M6 2 L${ancho / 2 - 1} 13 L${ancho - 8} 2" fill="none" stroke="${luz(color)}" stroke-width="4" stroke-linecap="round"/></pattern>`;
}

/** Trenza de ochos sobre fondo de punto bajo. */
function trenza(id, color) {
  const cabo = (d, tono) => `<path d="${d}" fill="none" stroke="${sombra(color, 0.4)}" stroke-width="25"/><path d="${d}" fill="none" stroke="${tono}" stroke-width="18"/>`;
  return `<pattern id="${id}" width="104" height="80" patternUnits="userSpaceOnUse">`
    + `<rect width="104" height="80" fill="${sombra(color, 0.16)}"/>`
    + `<path d="M8 0 V80 M96 0 V80" stroke="${sombra(color, 0.34)}" stroke-width="5" stroke-dasharray="9 5"/>`
    + cabo('M34 -4 C34 22 70 18 70 40 C70 62 34 58 34 84', color)
    + cabo('M70 -4 C70 12 58 17 52 20 M52 60 C46 63 70 68 70 84 M44 25 C36 29 34 33 34 40 C34 48 38 52 46 56', luz(color, 0.22))
    + '</pattern>';
}

/** Vuelta de varetas: un trazo grueso cortado en barras. */
const vuelta = (forma, color, grosor, barra = 11) =>
  `<${forma} fill="none" stroke="${sombra(color, 0.3)}" stroke-width="${grosor}"/>`
  + `<${forma} fill="none" stroke="${color}" stroke-width="${grosor - 2}" stroke-dasharray="${barra} 3.5"/>`;

function margarita(x, y, radio, petalo = '#fffaf0', centro = '#e8a926') {
  const petalos = Array.from({ length: 10 }, (_, i) =>
    `<ellipse cx="${n(x)}" cy="${n(y - radio * 0.62)}" rx="${n(radio * 0.2)}" ry="${n(radio * 0.4)}" transform="rotate(${i * 36} ${n(x)} ${n(y)})"/>`).join('');
  return `<g fill="${petalo}" stroke="${sombra(petalo, 0.22)}" stroke-width="1.5">${petalos}</g>`
    + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radio * 0.27)}" fill="${centro}"/>`
    + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radio * 0.15)}" fill="none" stroke="${sombra(centro, 0.3)}" stroke-width="3" stroke-dasharray="4 3"/>`;
}

/** Cuadro de la abuela: vueltas cuadradas alrededor de una flor. */
function cuadro(x, y, lado, color, vueltas = 2) {
  const grosor = lado * 0.13;
  let dibujo = `<rect x="${n(x)}" y="${n(y)}" width="${n(lado)}" height="${n(lado)}" rx="${n(lado * 0.09)}" fill="${sombra(color, 0.34)}"/>`;
  for (let v = 0; v < vueltas; v += 1) {
    const margen = grosor * (0.62 + v * 1.06);
    dibujo += vuelta(`rect x="${n(x + margen)}" y="${n(y + margen)}" width="${n(lado - margen * 2)}" height="${n(lado - margen * 2)}" rx="${n(lado * 0.08)}"`, v % 2 ? luz(color, 0.35) : color, grosor, lado * 0.075);
  }
  return dibujo + margarita(x + lado / 2, y + lado / 2, lado * (0.5 - vueltas * 0.115));
}

/** Números que parecen al azar pero salen iguales en cada ejecución. */
function dado(semilla) {
  let s = semilla;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function pompon(x, y, radio, color) {
  const azar = dado(7);
  const hebras = Array.from({ length: 150 }, (_, i) => {
    const angulo = (i / 150) * Math.PI * 2;
    const largo = radio * (0.86 + azar() * 0.2);
    const tono = [color, luz(color, 0.25), sombra(color, 0.16)][i % 3];
    return `<path d="M${n(x)} ${n(y)} L${n(x + Math.cos(angulo) * largo)} ${n(y + Math.sin(angulo) * largo)}" stroke="${tono}"/>`;
  }).join('');
  return `<g stroke-width="7" stroke-linecap="round">${hebras}</g>`;
}

function ovillo(x, y, radio, color, giro = 0) {
  const id = `o${Math.round(x)}-${Math.round(y)}`;
  const arcos = (inicio, tono, sentido) => Array.from({ length: 6 }, (_, i) => {
    const d = radio * (inicio + i * 0.17);
    return `<path d="M${n(x - radio)} ${n(y + d * sentido)} Q${n(x)} ${n(y + (d - radio * 0.75) * sentido)} ${n(x + radio)} ${n(y + d * sentido)}" stroke="${tono}"/>`;
  }).join('');
  return `<clipPath id="${id}"><circle cx="${n(x)}" cy="${n(y)}" r="${n(radio)}"/></clipPath>`
    + `<g clip-path="url(#${id})" transform="rotate(${giro} ${n(x)} ${n(y)})" fill="none" stroke-width="${n(radio * 0.1)}">`
    + `<circle cx="${n(x)}" cy="${n(y)}" r="${n(radio)}" fill="${color}" stroke="none"/>`
    + arcos(-0.35, sombra(color, 0.22), 1)
    + `<g transform="rotate(62 ${n(x)} ${n(y)})">${arcos(0.3, luz(color, 0.28), 1)}</g>`
    + `<g transform="rotate(-58 ${n(x)} ${n(y)})">${arcos(0.45, sombra(color, 0.14), 1)}</g></g>`;
}

/* --------------------------------------------------------------- lienzo */

function lienzo(titulo, fondo, defs, cuerpo, ancho = 800, alto = 800, margen = 0) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${margen} ${margen} ${ancho - margen * 2} ${alto - margen * 2}" width="${ancho}" height="${alto}">\n`
    + `<title>${titulo}</title>\n<defs>${defs}</defs>\n`
    + (fondo ? `<rect width="${ancho}" height="${alto}" fill="${fondo}"/>\n` : '')
    + cuerpo + '\n</svg>\n';
}
/** Sombra plana sobre la mesa: la silueta corrida. */
const sobreMesa = (silueta, fondo) => `<g transform="translate(14 18)" fill="${sombra(fondo, 0.2)}">${silueta}</g>`;

/* --------------------------------------------------------------- piezas */

function bolso(color) {
  const fondo = '#cde0dc';
  const asa = 'M232 372 C232 96 568 96 568 372';
  const cuadros = [0, 1, 2].flatMap((c) => [0, 1].map((f) => cuadro(172 + c * 152, 350 + f * 152, 152, color))).join('');
  const silueta = '<rect x="164" y="340" width="472" height="322" rx="34"/>';
  return lienzo('Bolso de cuadros con margaritas', fondo, '',
    sobreMesa(silueta + `<path d="${asa}" fill="none" stroke="${sombra(fondo, 0.2)}" stroke-width="36"/>`, fondo)
    + `<path d="${asa}" fill="none" stroke="${sombra(color, 0.36)}" stroke-width="36"/><path d="${asa}" fill="none" stroke="${color}" stroke-width="30" stroke-dasharray="12 4"/>`
    + `<g fill="${sombra(color, 0.36)}">${silueta}</g>${cuadros}`
    + `<path d="M180 345 H620" stroke="${luz(color, 0.2)}" stroke-width="20" stroke-linecap="round"/><path d="M180 345 H620" stroke="${sombra(color, 0.3)}" stroke-width="20" stroke-dasharray="3 13"/>`, 800, 800, 60);
}

function bolsoDetalle(color) {
  const cuadros = [-1, 0, 1].flatMap((c) => [-1, 0, 1].map((f) => cuadro(190 + c * 424, 190 + f * 424, 420, color))).join('');
  return lienzo('Detalle del cuadro con margarita', sombra(color, 0.34), '', cuadros);
}

function gorro(color) {
  const fondo = '#e3d8ec';
  const copa = '<path d="M196 540 C186 330 282 236 400 236 C518 236 614 330 604 540 Z"/>';
  const vueltaGorro = '<rect x="168" y="500" width="464" height="132" rx="44"/>';
  return lienzo('Gorro en punto elástico con pompón', fondo, elastico('a', color) + elastico('b', luz(color, 0.12), 40),
    sobreMesa(copa + vueltaGorro + '<circle cx="400" cy="196" r="84"/>', fondo)
    + `<g fill="url(#a)">${copa}</g>`
    + `<path d="M196 540 C186 330 282 236 400 236 C330 300 300 420 300 540 Z M604 540 C614 330 518 236 400 236 C470 300 500 420 500 540 Z" fill="${sombra(color, 0.6)}" opacity=".16"/>`
    + pompon(400, 196, 92, color === HILOS.crema ? HILOS.mostaza : HILOS.crema)
    + `<g fill="${sombra(color, 0.45)}" transform="translate(0 -8)" opacity=".5">${vueltaGorro}</g><g fill="url(#b)">${vueltaGorro}</g>`, 800, 800, 60);
}

function cardigan(color) {
  const fondo = '#f3dcca';
  const lado = 76;
  const cuadros = `<pattern id="q" x="248" y="214" width="${lado}" height="${lado}" patternUnits="userSpaceOnUse">${cuadro(0, 0, lado, color)}</pattern>`;
  const cuerpo = '<path d="M318 172 L248 206 L248 650 H552 L552 206 L482 172 Z"/>';
  const manga = 'M262 200 C214 214 190 252 176 312 L112 584 L208 612 L262 420 Z';
  const mangas = `<path d="${manga}"/><path d="${manga}" transform="matrix(-1 0 0 1 800 0)"/>`;
  const puno = '<path d="M113 580 L209 608 L196 656 L100 628 Z"/>';
  const punos = puno + `<g transform="matrix(-1 0 0 1 800 0)">${puno}</g>`;
  const borde = 'M330 168 C336 268 384 330 390 400 V676 M470 168 C464 268 416 330 410 400 V676';
  const bolsillo = (x) => `<rect x="${x}" y="516" width="130" height="84" rx="8" fill="url(#p)"/><path d="M${x} 520 h130" stroke="${luz(color, 0.35)}" stroke-width="12" stroke-dasharray="8 3"/>`;
  return lienzo('Cárdigan abierto de cuadros', fondo, cuadros + puntoBajo('p', color, 20) + elastico('e', sombra(color, 0.12), 20),
    sobreMesa(cuerpo + mangas + punos + '<rect x="248" y="640" width="304" height="46" rx="8"/>', fondo)
    + `<g fill="url(#p)">${mangas}</g><g fill="url(#e)">${punos}</g>`
    + `<path d="M330 168 C360 190 440 190 470 168 L410 400 H390 Z" fill="${sombra(color, 0.55)}"/>`
    + `<path d="M330 168 L248 206 V650 H390 V400 C384 330 336 268 330 168 Z M470 168 L552 206 V650 H410 V400 C416 330 464 268 470 168 Z" fill="url(#q)"/>`
    + `<rect x="248" y="640" width="142" height="46" rx="8" fill="url(#e)"/><rect x="410" y="640" width="142" height="46" rx="8" fill="url(#e)"/>`
    + bolsillo(254) + bolsillo(416)
    + `<path d="${borde}" fill="none" stroke="${sombra(color, 0.4)}" stroke-width="26"/><path d="${borde}" fill="none" stroke="${luz(color, 0.18)}" stroke-width="21" stroke-dasharray="9 3"/>`, 800, 800, 60);
}

function posavaso(x, y, color, giro) {
  const radio = 122;
  const ondas = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return `<circle cx="${n(x + Math.cos(a) * radio)}" cy="${n(y + Math.sin(a) * radio)}" r="19"/>`;
  }).join('');
  const rayos = Array.from({ length: 14 }, (_, i) => `<ellipse cx="${x}" cy="${y - 52}" rx="9.5" ry="22" transform="rotate(${n((i * 360) / 14)} ${x} ${y})"/>`).join('');
  const crema = HILOS.crema;
  return `<g transform="rotate(${giro} ${x} ${y})">`
    + `<g fill="${sombra(color, 0.16)}">${ondas}</g><circle cx="${x}" cy="${y}" r="${radio}" fill="${sombra(color, 0.3)}"/>`
    + vuelta(`circle cx="${x}" cy="${y}" r="107"`, color, 30, 10)
    + vuelta(`circle cx="${x}" cy="${y}" r="82"`, crema, 20, 9)
    + `<circle cx="${x}" cy="${y}" r="72" fill="${sombra(color, 0.2)}"/><g fill="${luz(color, 0.22)}">${rayos}</g>`
    + vuelta(`circle cx="${x}" cy="${y}" r="21"`, crema, 18, 6) + `<circle cx="${x}" cy="${y}" r="9" fill="${color}"/></g>`;
}

function posavasos(colores) {
  const fondo = '#d5def0';
  const lugares = [[262, 268, 0], [540, 244, 12], [278, 548, 20], [552, 528, 5]];
  return lienzo('Cuatro posavasos redondos', fondo, '',
    lugares.map(([x, y, giro], i) => sobreMesa(`<circle cx="${x}" cy="${y}" r="138"/>`, fondo) + posavaso(x, y, colores[i % colores.length], giro)).join(''), 800, 800, 60);
}

function manta(color) {
  const fondo = '#f1d9e2';
  const dobleces = [0, 1, 2].map((i) => `<rect x="${128 + i * 6}" y="${262 + i * 128}" width="${544 - i * 4}" height="136" rx="58"/>`);
  const flecos = Array.from({ length: 11 }, (_, i) => {
    const x = 414 + i * 17;
    return `<path d="M${x} 640 q${i % 2 ? 5 : -5} 34 0 68" stroke="${i % 2 ? color : luz(color, 0.18)}"/>`;
  }).join('');
  return lienzo('Manta doblada en punto trenzado', fondo, trenza('t', color) + puntoBajo('p', color, 24),
    sobreMesa(dobleces.join(''), fondo)
    + [2, 1, 0].map((i) => `<g fill="url(#t)" stroke="${sombra(color, 0.42)}" stroke-width="5">${dobleces[i]}</g>`).join('')
    + `<rect x="396" y="262" width="202" height="388" rx="10" fill="${sombra(color, 0.5)}" opacity=".35" transform="translate(10 8)"/>`
    + `<path d="M396 292 Q396 256 432 256 H560 Q598 256 598 292 V640 H396 Z" fill="url(#p)" stroke="${sombra(color, 0.42)}" stroke-width="4"/>`
    + `<path d="M396 612 H598" stroke="${luz(color, 0.3)}" stroke-width="16" stroke-dasharray="9 4"/>`
    + `<g fill="none" stroke-width="10" stroke-linecap="round">${flecos}</g>`, 800, 800, 60);
}

function osito(bufanda) {
  const fondo = '#d3e5cf';
  const pelo = '#b98757';
  const claro = '#ecd2ac';
  const orejas = '<circle cx="288" cy="176" r="54"/><circle cx="512" cy="176" r="54"/>';
  const cabeza = '<ellipse cx="400" cy="276" rx="158" ry="142"/>';
  const cuerpo = '<ellipse cx="400" cy="530" rx="136" ry="152"/>';
  const brazos = '<ellipse cx="256" cy="492" rx="44" ry="92" transform="rotate(26 256 492)"/><ellipse cx="544" cy="492" rx="44" ry="92" transform="rotate(-26 544 492)"/>';
  const patas = '<ellipse cx="302" cy="654" rx="66" ry="62"/><ellipse cx="498" cy="654" rx="66" ry="62"/>';
  const linea = `stroke="${sombra(pelo, 0.4)}" stroke-width="4"`;
  const cola = 'M446 402 L494 412 L508 560 L446 566 Z';
  const flecos = [452, 466, 480, 494].map((x) => `M${x} 562 l3 30`).join(' ');
  return lienzo('Osito amigurumi con bufanda', fondo, puntoBajo('p', pelo, 24) + puntoBajo('c', claro, 20) + puntoBajo('b', bufanda, 22),
    sobreMesa(orejas + cabeza + cuerpo + brazos + patas, fondo)
    + `<g fill="url(#p)" ${linea}>${orejas}${cuerpo}${brazos}${patas}</g>`
    + '<g fill="url(#c)"><circle cx="288" cy="180" r="30"/><circle cx="512" cy="180" r="30"/><ellipse cx="400" cy="560" rx="76" ry="88"/><circle cx="302" cy="660" r="36"/><circle cx="498" cy="660" r="36"/></g>'
    + `<g fill="url(#p)" ${linea}>${cabeza}</g><ellipse cx="400" cy="322" rx="68" ry="54" fill="url(#c)"/>`
    + `<g fill="${MARCA.tinta}"><circle cx="330" cy="262" r="16"/><circle cx="470" cy="262" r="16"/><path d="M376 294 Q400 284 424 294 Q420 320 400 322 Q380 320 376 294 Z"/></g>`
    + '<g fill="#fff"><circle cx="335" cy="256" r="5"/><circle cx="475" cy="256" r="5"/></g>'
    + `<path d="M400 320 V336 M372 340 Q386 354 400 338 Q414 354 428 340" fill="none" stroke="${MARCA.tinta}" stroke-width="5" stroke-linecap="round"/>`
    + `<g stroke="${sombra(bufanda, 0.42)}" stroke-width="4" fill="url(#b)"><path d="${cola}"/><path d="M272 382 Q400 452 528 382 Q548 410 526 430 Q400 496 274 430 Q252 410 272 382 Z"/></g>`
    + `<path d="${flecos}" stroke="${bufanda}" stroke-width="9" stroke-linecap="round"/>`, 800, 800, 60);
}

function top(color) {
  const fondo = '#fae5b4';
  const abanico = [-60, -30, 0, 30, 60].map((g) => `<path d="M30 46 V12" transform="rotate(${g} 30 46)"/>`).join('');
  const calado = `<pattern id="c" width="60" height="44" patternUnits="userSpaceOnUse"><rect width="60" height="44" fill="${color}"/>`
    + `<g stroke="${luz(color, 0.42)}" stroke-width="6" stroke-linecap="round">${abanico}</g><g fill="${sombra(color, 0.42)}"><circle cx="0" cy="38" r="5"/><circle cx="60" cy="38" r="5"/></g></pattern>`;
  const cuerpo = '<path d="M214 372 C250 330 268 270 288 226 C330 262 372 306 400 340 C428 306 470 262 512 226 C532 270 550 330 586 372 L572 610 H228 Z"/>';
  const tiras = 'M288 232 C280 170 300 120 336 96 M512 232 C520 170 500 120 464 96';
  const ondas = Array.from({ length: 9 }, (_, i) => `<circle cx="${247 + i * 38.3}" cy="614" r="21"/>`).join('');
  const orilla = 'M214 372 C250 330 268 270 288 226 C330 262 372 306 400 340 C428 306 470 262 512 226 C532 270 550 330 586 372';
  return lienzo('Top de tiras en punto calado', fondo, calado,
    sobreMesa(cuerpo + ondas, fondo)
    + `<path d="${tiras}" fill="none" stroke="${sombra(color, 0.35)}" stroke-width="17" stroke-linecap="round"/><path d="${tiras}" fill="none" stroke="${luz(color, 0.15)}" stroke-width="12" stroke-dasharray="9 4"/>`
    + `<g fill="${color}" stroke="${sombra(color, 0.3)}" stroke-width="4">${ondas}</g><g fill="url(#c)">${cuerpo}</g>`
    + `<path d="${orilla} M228 598 H572 M218 440 H582" fill="none" stroke="${sombra(color, 0.35)}" stroke-width="17"/><path d="${orilla} M228 598 H572 M218 440 H582" fill="none" stroke="${luz(color, 0.3)}" stroke-width="13" stroke-dasharray="8 4"/>`, 800, 800, 60);
}

function colgante() {
  const fondo = '#43284a';
  const hilo = HILOS.crema;
  const azar = dado(11);
  const flecos = Array.from({ length: 45 }, (_, i) => {
    const x = 180 + i * 10;
    const centro = Math.abs(i - 22) / 22;
    const largo = 700 - centro * 190 + azar() * 12;
    const tono = [hilo, luz(hilo, 0.35), sombra(hilo, 0.14)][i % 3];
    return `<path d="M${x} 176 V${n(largo)}" stroke="${tono}"/>`;
  }).join('');
  const luna = 'M452 262 A136 136 0 1 0 452 510 A108 108 0 1 1 452 262 Z';
  const estrella = (x, y, r) => `<path d="${Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const largo = i % 2 ? r * 0.48 : r;
    return `${i ? 'L' : 'M'}${n(x + Math.cos(a) * largo)} ${n(y + Math.sin(a) * largo)}`;
  }).join(' ')} Z"/>`;
  return lienzo('Colgante de pared con luna y flecos', fondo, puntoBajo('m', HILOS.mostaza, 22),
    `<path d="M190 168 L400 64 L610 168" fill="none" stroke="${hilo}" stroke-width="7"/><circle cx="400" cy="62" r="9" fill="${luz(fondo, 0.4)}"/>`
    + `<g stroke-width="9" stroke-linecap="round">${flecos}</g>`
    + `<circle cx="400" cy="386" r="176" fill="${fondo}"/><circle cx="400" cy="386" r="176" fill="none" stroke="${hilo}" stroke-width="22"/><circle cx="400" cy="386" r="176" fill="none" stroke="${sombra(hilo, 0.35)}" stroke-width="22" stroke-dasharray="4 14"/>`
    + `<g stroke="${sombra(HILOS.mostaza, 0.35)}" stroke-width="4" fill="url(#m)"><path d="${luna}"/>${estrella(470, 340, 30)}${estrella(500, 432, 20)}${estrella(430, 402, 16)}</g>`
    + '<path d="M130 176 C240 160 330 190 440 172 C540 158 610 182 672 170" fill="none" stroke="#7a5236" stroke-width="26" stroke-linecap="round"/><path d="M150 172 C260 160 340 184 450 168" fill="none" stroke="#a37650" stroke-width="6" stroke-linecap="round"/>', 800, 800, 24);
}

function taller() {
  const fondo = '#cde0dc';
  const estante = (y) => `<rect x="60" y="${y}" width="680" height="24" rx="5" fill="#a87447"/><rect x="60" y="${y + 24}" width="680" height="10" fill="${sombra(fondo, 0.22)}"/>`;
  const fila = (y, colores, inicio) => colores.map((c, i) => ovillo(inicio + i * 112, y, 54, HILOS[c], i * 37)).join('');
  return lienzo('Estante del taller con ovillos de hilo', fondo, puntoBajo('w', HILOS['rosa-palo'], 20),
    estante(238) + estante(478)
    + fila(184, ['mostaza', 'terracota', 'crema', 'verde-salvia', 'vino'], 128)
    + `<path d="M646 238 V122 a14 14 0 0 1 14 -14 h52 a14 14 0 0 1 14 14 V238 Z" fill="${MARCA.crema}"/><g stroke-width="10" stroke-linecap="round"><path d="M668 108 L656 34" stroke="${HILOS.azul}"/><path d="M686 108 V22" stroke="${MARCA.malva}"/><path d="M704 108 L720 40" stroke="${HILOS['verde-oliva']}"/></g>`
    + `<rect x="92" y="372" width="196" height="106" rx="16" fill="url(#w)"/><rect x="104" y="320" width="172" height="58" rx="22" fill="${HILOS.crema}"/><path d="M116 349 H264" stroke="${sombra(HILOS.crema, 0.25)}" stroke-width="44" stroke-dasharray="4 11"/>`
    + fila(424, ['azul', 'camel', 'rosa-palo'], 372)
    + `<path d="M596 478 C640 520 610 566 660 572 S720 548 700 520" fill="none" stroke="${HILOS['rosa-palo']}" stroke-width="7" stroke-linecap="round"/>`, 800, 600);
}

function logo() {
  return lienzo('Hebra', '', '', `<circle cx="256" cy="256" r="256" fill="${MARCA.malva}"/>${margarita(256, 256, 200, MARCA.crema, MARCA.mantequilla)}`, 512, 512);
}

function sinFoto() {
  const fondo = '#e7e0ea';
  return lienzo('Foto en camino', fondo, '',
    ovillo(400, 350, 130, '#b9a9bf')
    + `<path d="M500 432 C580 480 500 540 420 520 S260 520 250 560" fill="none" stroke="#b9a9bf" stroke-width="13" stroke-linecap="round"/>`
    + `<text x="400" y="650" text-anchor="middle" font-family="system-ui, sans-serif" font-size="38" font-weight="700" fill="#6b5570">Foto en camino</text>`);
}

/* ------------------------------------------------------------- archivos */

/** Una entrada por archivo: agregar un color es agregar su nombre a la lista. */
export function dibujar() {
  const archivos = {};
  const porColor = (pieza, colores, dibujo) => colores.forEach((c) => { archivos[`productos/${pieza}-${c}.svg`] = dibujo(HILOS[c]); });

  porColor('bolso', ['beige', 'rosa-palo', 'verde-salvia', 'terracota'], bolso);
  archivos['productos/bolso-detalle.svg'] = bolsoDetalle(HILOS['rosa-palo']);
  porColor('gorro', ['crema', 'mostaza', 'gris', 'vino'], gorro);
  porColor('cardigan', ['camel', 'verde-oliva', 'beige'], cardigan);
  porColor('posavasos', ['mostaza', 'terracota', 'verde-salvia'], (color) => posavasos([color]));
  archivos['productos/posavasos-surtido.svg'] = posavasos([HILOS.mostaza, HILOS.terracota, HILOS['verde-salvia'], HILOS.azul]);
  porColor('manta', ['crema', 'gris-perla', 'terracota'], manta);
  porColor('osito', ['rojo', 'azul', 'verde', 'amarillo'], osito);
  archivos['productos/top.svg'] = top('#e2745a');
  archivos['productos/colgante.svg'] = colgante();
  archivos['taller.svg'] = taller();
  archivos['logo.svg'] = logo();
  archivos['icono.svg'] = logo();
  archivos['sin-foto.svg'] = sinFoto();
  return archivos;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const carpeta = join(RAIZ, 'imagenes');
  mkdirSync(join(carpeta, 'productos'), { recursive: true });
  const archivos = dibujar();
  Object.entries(archivos).forEach(([nombre, svg]) => writeFileSync(join(carpeta, nombre), svg));
  console.log(`✔ ${Object.keys(archivos).length} ilustraciones en imagenes/`);
}
