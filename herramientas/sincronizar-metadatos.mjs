/**
 * Copia el nombre, la descripción, los colores y la foto para compartir desde
 * datos/config.js hacia index.html (etiquetas <title>, description, og:*) y
 * manifest.webmanifest.
 *
 * ¿Por qué? WhatsApp, Facebook y Google leen esas etiquetas SIN ejecutar
 * JavaScript, así que tienen que estar escritas en el HTML. La página en sí
 * las actualiza en vivo, pero la vista previa al compartir el enlace no.
 *
 * Uso:  node herramientas/sincronizar-metadatos.mjs   (o PREPARAR-PUBLICACION.cmd)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function cargarConfig() {
  const codigo = readFileSync(join(RAIZ, 'datos', 'config.js'), 'utf8');
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);
  new vm.Script(codigo, { filename: 'datos/config.js' }).runInContext(sandbox, { timeout: 2000 });
  if (!sandbox.window.TIENDA_CONFIG) throw new Error('datos/config.js no define window.TIENDA_CONFIG');
  return sandbox.window.TIENDA_CONFIG;
}

const escaparAtributo = (texto) => String(texto ?? '')
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function reemplazarObligatorio(html, regex, nuevo, descripcion) {
  if (!regex.test(html)) throw new Error(`No encontré en index.html la etiqueta de ${descripcion}. ¿Se editó a mano?`);
  return html.replace(regex, nuevo);
}

const config = cargarConfig();
const negocio = config.negocio || {};
const publicacion = config.publicacion || {};
const nombre = String(negocio.nombre || 'Mi tienda').trim();
const eslogan = String(negocio.eslogan || '').trim();
const titulo = eslogan ? `${nombre} · ${eslogan}` : nombre;
const descripcion = String(negocio.descripcion || eslogan || '').trim();
const colorPrimario = (config.colores && config.colores.primario) || '#c4655a';
const colorFondo = (config.colores && config.colores.fondo) || '#fbf6ef';
const url = String(publicacion.url || '').trim().replace(/\/+$/, '');
const imagenCompartir = String(publicacion.imagenCompartir || 'portada.jpg').trim();
const rutaImagen = `imagenes/${imagenCompartir}`;
const imagenAbsoluta = url ? `${url}/${rutaImagen}` : rutaImagen;

const cambios = [];

/* ---------- index.html ---------- */
const rutaHtml = join(RAIZ, 'index.html');
let html = readFileSync(rutaHtml, 'utf8');
const original = html;

html = reemplazarObligatorio(html, /<title>[^<]*<\/title>/, `<title>${escaparAtributo(titulo)}</title>`, '<title>');
html = reemplazarObligatorio(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${escaparAtributo(descripcion)}">`, 'description');
html = reemplazarObligatorio(html, /<meta name="theme-color" content="[^"]*">/, `<meta name="theme-color" content="${escaparAtributo(colorPrimario)}">`, 'theme-color');
html = reemplazarObligatorio(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escaparAtributo(titulo)}">`, 'og:title');
html = reemplazarObligatorio(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escaparAtributo(descripcion)}">`, 'og:description');
html = reemplazarObligatorio(html, /<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escaparAtributo(imagenAbsoluta)}">`, 'og:image');

if (url) {
  const etiquetaUrl = `<meta property="og:url" content="${escaparAtributo(url + '/')}">`;
  html = /<meta property="og:url" content="[^"]*">/.test(html)
    ? html.replace(/<meta property="og:url" content="[^"]*">/, etiquetaUrl)
    : html.replace(/(<meta property="og:type" content="website">)/, `$1\n  ${etiquetaUrl}`);
} else {
  html = html.replace(/\n\s*<meta property="og:url" content="[^"]*">/, '');
}

if (html !== original) {
  writeFileSync(rutaHtml, html);
  cambios.push('index.html (título, descripción, color y vista previa para compartir)');
}

/* ---------- manifest.webmanifest ---------- */
const rutaManifest = join(RAIZ, 'manifest.webmanifest');
// Se lee una sola vez y se compara con lo leído: revisar con existsSync y volver a leer
// antes de escribir deja un hueco en el que el archivo puede cambiar (alerta de CodeQL).
let textoManifest = null;
try {
  textoManifest = readFileSync(rutaManifest, 'utf8');
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
if (textoManifest !== null) {
  const manifest = JSON.parse(textoManifest);
  const nuevo = {
    ...manifest,
    name: titulo,
    short_name: nombre.slice(0, 12),
    description: descripcion,
    theme_color: colorPrimario,
    background_color: colorFondo,
  };
  const texto = JSON.stringify(nuevo, null, 2) + '\n';
  if (texto !== textoManifest) {
    writeFileSync(rutaManifest, texto);
    cambios.push('manifest.webmanifest (nombre e ícono al "agregar a inicio")');
  }
}

/* ---------- reporte ---------- */
console.log('');
console.log('══════════════════════════════════════════════════');
console.log('  METADATOS PARA COMPARTIR');
console.log('══════════════════════════════════════════════════');
console.log(`  Título:      ${titulo}`);
console.log(`  Descripción: ${descripcion.slice(0, 90)}${descripcion.length > 90 ? '…' : ''}`);
console.log(`  Foto:        ${imagenAbsoluta}`);
if (!existsSync(join(RAIZ, rutaImagen))) {
  console.log(`  ⚠ La foto ${rutaImagen} no existe todavía. Copia una foto JPG o PNG con ese nombre en la carpeta imagenes/`);
  console.log('    (tamaño recomendado 1200 × 630) para que al compartir el enlace salga con imagen.');
}
if (!url) {
  console.log('  ⚠ publicacion.url está vacío en datos/config.js. Cuando publiques la página, escribe ahí su dirección');
  console.log('    (ej. "https://hebra.netlify.app") y vuelve a ejecutar esto: sin eso WhatsApp no muestra la foto.');
}
console.log('');
console.log(cambios.length ? `✔ Actualizado: ${cambios.join(' y ')}.` : '✔ Todo ya estaba sincronizado; no hubo cambios.');
console.log('');
