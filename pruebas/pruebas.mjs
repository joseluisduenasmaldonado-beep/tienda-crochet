/**
 * Pruebas automáticas de la lógica pura (catálogo, carrito, pedido, formato).
 * Los módulos del navegador se cargan en un entorno simulado con `window`.
 *
 * Uso:  node --test pruebas/pruebas.mjs
 */
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function cargarNucleo() {
  const sandbox = { console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  ['util', 'formato', 'catalogo', 'carrito', 'pedido'].forEach((modulo) => {
    const ruta = join(RAIZ, 'js', 'nucleo', modulo + '.js');
    new vm.Script(readFileSync(ruta, 'utf8'), { filename: ruta }).runInContext(sandbox);
  });
  return sandbox.Tienda;
}

const Tienda = cargarNucleo();
const formato = Tienda.formato.crearFormateador({ codigo: 'COP', locale: 'es-CO', decimales: 0 });
const config = { negocio: { nombre: 'Hebra' }, whatsapp: { numero: '573001234567' } };

const bolso = Tienda.catalogo.normalizarProducto({
  id: 'bolso', nombre: 'Bolso', categoria: 'accesorios', precio: 95000, imagenes: ['bolso.jpg'],
  opciones: [{ nombre: 'Color', valores: ['Beige', 'Rosa'] }],
});
const gorro = Tienda.catalogo.normalizarProducto({ id: 'gorro', nombre: 'Gorro', categoria: 'prendas', precio: 48000 });
const luna = Tienda.catalogo.normalizarProducto({ id: 'luna', nombre: 'Colgante Luna', categoria: 'hogar', precio: null });

describe('formato', () => {
  test('formatea pesos colombianos sin decimales y con separador de miles', () => {
    const texto = formato.precio(120000);
    assert.match(texto, /120\.000/);
    assert.ok(!texto.includes(String.fromCharCode(0xa0)), 'no debe contener espacios duros');
  });
  test('precio nulo o inválido muestra "Consultar precio"', () => {
    assert.equal(formato.precio(null), 'Consultar precio');
    assert.equal(formato.precio('abc'), 'Consultar precio');
  });
  test('moneda inválida no rompe la página', () => {
    const roto = Tienda.formato.crearFormateador({ codigo: 'XYZ123', locale: 'zz-ZZ' });
    assert.equal(roto.precio(10), '10');
  });
});

describe('catalogo', () => {
  test('descarta productos sin id o sin nombre y los ids repetidos', () => {
    const lista = Tienda.catalogo.normalizarCatalogo([
      { id: 'a', nombre: 'A', categoria: 'x' },
      { id: 'a', nombre: 'A bis', categoria: 'x' },
      { nombre: 'sin id', categoria: 'x' },
      { id: 'b', categoria: 'x' },
      null,
    ]);
    assert.equal(lista.length, 1);
    assert.equal(lista[0].nombre, 'A');
  });
  test('rellena valores por defecto y limpia opciones inválidas', () => {
    const p = Tienda.catalogo.normalizarProducto({ id: 'p', nombre: 'P', categoria: 'c', opciones: [{ nombre: 'Talla', valores: [] }, { valores: ['x'] }] });
    assert.equal(p.disponibilidad, 'disponible');
    assert.equal(p.imagenes.length, 0);
    assert.equal(p.opciones.length, 0);
    assert.equal(p.precio, null);
    assert.equal(p.destacado, false);
  });
  test('precioAntes solo se conserva si es mayor que el precio', () => {
    assert.equal(Tienda.catalogo.normalizarProducto({ id: 'p', nombre: 'P', precio: 100, precioAntes: 80 }).precioAntes, null);
    assert.equal(Tienda.catalogo.normalizarProducto({ id: 'p', nombre: 'P', precio: 100, precioAntes: 120 }).precioAntes, 120);
  });
  test('filtra por categoría y busca sin importar tildes ni mayúsculas', () => {
    const productos = [bolso, gorro, luna];
    assert.deepEqual(Tienda.catalogo.filtrar(productos, { categoria: 'prendas' }).map((p) => p.id), ['gorro']);
    assert.deepEqual(Tienda.catalogo.filtrar(productos, { busqueda: 'LUNA' }).map((p) => p.id), ['luna']);
    assert.deepEqual(Tienda.catalogo.filtrar(productos, { busqueda: 'colgante luna' }).map((p) => p.id), ['luna']);
    assert.deepEqual(Tienda.catalogo.filtrar(productos, { categoria: 'hogar', busqueda: 'bolso' }), []);
  });
  test('solo lista categorías con productos, en el orden de config', () => {
    const categorias = Tienda.catalogo.categoriasConProductos(
      [{ id: 'hogar', nombre: 'Hogar' }, { id: 'vacia', nombre: 'Vacía' }, { id: 'prendas', nombre: 'Prendas' }],
      [bolso, gorro, luna]
    );
    assert.deepEqual(categorias.map((c) => c.id), ['hogar', 'prendas']);
    assert.equal(categorias[0].cantidad, 1);
  });
});

describe('carrito', () => {
  test('agrega y acumula el mismo producto con las mismas opciones', () => {
    let items = Tienda.carrito.agregar([], bolso, { Color: 'Beige' }, 1);
    items = Tienda.carrito.agregar(items, bolso, { Color: 'Beige' }, 2);
    assert.equal(items.length, 1);
    assert.equal(items[0].cantidad, 3);
  });
  test('el mismo producto con otra opción es otro ítem', () => {
    let items = Tienda.carrito.agregar([], bolso, { Color: 'Beige' }, 1);
    items = Tienda.carrito.agregar(items, bolso, { Color: 'Rosa' }, 1);
    assert.equal(items.length, 2);
    assert.notEqual(items[0].clave, items[1].clave);
  });
  test('no modifica la lista original', () => {
    const original = Tienda.carrito.agregar([], gorro, {}, 1);
    const copia = Tienda.carrito.agregar(original, gorro, {}, 1);
    assert.equal(original[0].cantidad, 1);
    assert.equal(copia[0].cantidad, 2);
  });
  test('limita la cantidad a 99 y corrige valores inválidos', () => {
    const items = Tienda.carrito.agregar([], gorro, {}, 500);
    assert.equal(items[0].cantidad, 99);
    assert.equal(Tienda.carrito.agregar([], gorro, {}, 'abc')[0].cantidad, 1);
  });
  test('cantidad 0 elimina el ítem', () => {
    const items = Tienda.carrito.agregar([], gorro, {}, 2);
    assert.deepEqual(Tienda.carrito.cambiarCantidad(items, items[0].clave, 0), []);
  });
  test('total suma solo precios conocidos y avisa de los pendientes', () => {
    let items = Tienda.carrito.agregar([], bolso, { Color: 'Beige' }, 2);
    items = Tienda.carrito.agregar(items, luna, {}, 1);
    assert.equal(Tienda.carrito.total(items), 190000);
    assert.equal(Tienda.carrito.tienePreciosPorConfirmar(items), true);
    assert.equal(Tienda.carrito.cantidadTotal(items), 3);
  });
  test('sincronizar quita productos inexistentes o agotados y refresca precios', () => {
    const guardado = [
      { clave: 'bolso|Color=Beige', productoId: 'bolso', nombre: 'Viejo', precio: 1, cantidad: 2, opciones: { Color: 'Beige' } },
      { clave: 'borrado', productoId: 'borrado', nombre: 'X', precio: 1, cantidad: 1, opciones: {} },
      { clave: 'agotado', productoId: 'agotado', nombre: 'Y', precio: 1, cantidad: 1, opciones: {} },
      'basura',
    ];
    const catalogo = [bolso, Tienda.catalogo.normalizarProducto({ id: 'agotado', nombre: 'Y', disponibilidad: 'agotado' })];
    const items = Tienda.carrito.sincronizar(guardado, catalogo);
    assert.equal(items.length, 1);
    assert.equal(items[0].precio, 95000);
    assert.equal(items[0].nombre, 'Bolso');
    assert.equal(items[0].cantidad, 2);
  });
});

describe('pedido', () => {
  test('valida y limpia el número de WhatsApp', () => {
    assert.equal(Tienda.pedido.numeroValido('573001234567'), true);
    assert.equal(Tienda.pedido.numeroValido('+57 300 123 4567'), true);
    assert.equal(Tienda.pedido.numeroValido('1234'), false);
    assert.equal(Tienda.pedido.numeroValido(''), false);
    assert.equal(Tienda.pedido.limpiarNumero('+57 (300) 123-4567'), '573001234567');
  });
  test('arma el enlace wa.me con el mensaje codificado', () => {
    const enlace = Tienda.pedido.enlaceWhatsApp('+57 300 123 4567', 'Hola & adiós');
    assert.equal(enlace, 'https://wa.me/573001234567?text=Hola%20%26%20adi%C3%B3s');
  });
  test('el mensaje del pedido incluye ítems, opciones, total, nombre y notas', () => {
    let items = Tienda.carrito.agregar([], bolso, { Color: 'Beige' }, 2);
    items = Tienda.carrito.agregar(items, gorro, {}, 1);
    const mensaje = Tienda.pedido.construirMensajePedido({
      items, cliente: { nombre: 'Ana', notas: 'Envío a Cali' }, config, formato,
    });
    assert.match(mensaje, /¡Hola Hebra!/);
    assert.match(mensaje, /1\. Bolso \(Color: Beige\) × 2 — \$ 190\.000/);
    assert.match(mensaje, /2\. Gorro × 1 — \$ 48\.000/);
    assert.match(mensaje, /\*Total productos:\* \$ 238\.000/);
    assert.match(mensaje, /\*Mi nombre:\* Ana/);
    assert.match(mensaje, /\*Notas:\* Envío a Cali/);
  });
  test('con productos sin precio muestra subtotal y aviso', () => {
    let items = Tienda.carrito.agregar([], gorro, {}, 1);
    items = Tienda.carrito.agregar(items, luna, {}, 1);
    const mensaje = Tienda.pedido.construirMensajePedido({ items, cliente: {}, config, formato });
    assert.match(mensaje, /precio por confirmar/);
    assert.match(mensaje, /\*Subtotal:\* \$ 48\.000/);
    assert.ok(!mensaje.includes('Mi nombre'));
  });
  test('mensaje de consulta y saludo', () => {
    assert.match(Tienda.pedido.construirMensajeConsulta(bolso, config), /\*Bolso\*/);
    assert.equal(Tienda.pedido.construirMensajeSaludo({ whatsapp: { saludo: 'Hola!' } }), 'Hola!');
    assert.match(Tienda.pedido.construirMensajeSaludo(config), /¡Hola Hebra!/);
  });
});

describe('util', () => {
  test('escapa HTML', () => {
    assert.equal(Tienda.util.escaparHtml('<b>"x" & \'y\'</b>'), '&lt;b&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/b&gt;');
  });
  test('normaliza texto y genera clases seguras', () => {
    assert.equal(Tienda.util.normalizarTexto('  Cárdigan OTOÑO '), 'cardigan otono');
    assert.equal(Tienda.util.aClase('A pedido'), 'a-pedido');
  });
  test('resuelve rutas de imagen', () => {
    assert.equal(Tienda.util.rutaImagen('foto.jpg', 'productos'), 'imagenes/productos/foto.jpg');
    assert.equal(Tienda.util.rutaImagen('', 'productos'), 'imagenes/sin-foto.svg');
    assert.equal(Tienda.util.rutaImagen('https://x.com/a.jpg', 'productos'), 'https://x.com/a.jpg');
    assert.equal(Tienda.util.rutaImagen('portada.jpg'), 'imagenes/portada.jpg');
  });
});
