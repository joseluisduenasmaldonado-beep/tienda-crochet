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
import { tieneUbicacionGps } from '../herramientas/ubicacion-fotos.mjs';
import { dibujar } from '../herramientas/ilustraciones.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function cargarNucleo() {
  const sandbox = { console };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  ['util', 'formato', 'catalogo', 'carrito', 'pedido', 'tejido'].forEach((modulo) => {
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
      items, cliente: { nombre: 'Ana', ciudad: 'Cali', notas: 'Para regalo' }, config, formato,
    });
    assert.match(mensaje, /¡Hola Hebra!/);
    assert.match(mensaje, /1\. Bolso \(Color: Beige\) × 2 — \$ 190\.000/);
    assert.match(mensaje, /2\. Gorro × 1 — \$ 48\.000/);
    assert.match(mensaje, /\*Total productos:\* \$ 238\.000/);
    assert.match(mensaje, /\*Mi nombre:\* Ana/);
    assert.match(mensaje, /\*Ciudad de envío:\* Cali/);
    assert.match(mensaje, /\*Notas:\* Para regalo/);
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

describe('foto según la opción elegida', () => {
  const gorroConFotos = Tienda.catalogo.normalizarProducto({
    id: 'g', nombre: 'Gorro', imagenes: ['gorro.jpg'],
    opciones: [
      { nombre: 'Talla', valores: ['S', 'M'] },
      { nombre: 'Color', valores: ['Vino', 'Gris'], fotos: { Vino: 'gorro-vino.jpg', Azul: 'gorro-azul.jpg' } },
    ],
  });
  const foto = (seleccion) => Tienda.catalogo.fotoDeSeleccion(gorroConFotos, seleccion);

  test('usa la foto del valor y, si no tiene, la principal', () => {
    assert.equal(foto({ Talla: 'S', Color: 'Vino' }), 'gorro-vino.jpg');
    assert.equal(foto({ Talla: 'S', Color: 'Gris' }), 'gorro.jpg');
    assert.equal(foto(undefined), 'gorro.jpg');
    assert.equal(Tienda.catalogo.fotoDeSeleccion(gorro, {}), '');
  });
  test('descarta fotos de valores que no existen', () => {
    assert.deepEqual(Object.keys(gorroConFotos.opciones[1].fotos), ['Vino']);
    assert.equal(foto({ Color: 'Azul' }), 'gorro.jpg');
    assert.equal(foto({ Color: 'constructor' }), 'gorro.jpg');
  });
  test('el carrito guarda la foto elegida y la conserva al sincronizar', () => {
    const items = Tienda.carrito.agregar([], gorroConFotos, { Talla: 'S', Color: 'Vino' }, 1);
    assert.equal(items[0].imagen, 'gorro-vino.jpg');
    assert.equal(Tienda.carrito.sincronizar(items, [gorroConFotos])[0].imagen, 'gorro-vino.jpg');
  });
});

describe('búsqueda como la escribe un cliente', () => {
  const crudos = [
    { id: 'gorro', nombre: 'Gorro Nube', categoria: 'prendas', opciones: [{ nombre: 'Color', valores: ['Vino'] }] },
    { id: 'manta', nombre: 'Manta Abrazo', categoria: 'hogar', opciones: [{ nombre: 'Color', valores: ['Terracota'] }] },
    { id: 'oso', nombre: 'Osito', categoria: 'amigurumis', palabrasClave: ['peluche'], opciones: [{ nombre: 'Bufanda', valores: ['Rojo', 'Azul'] }] },
    { id: 'cardigan', nombre: 'Cárdigan', categoria: 'prendas', opciones: [{ nombre: 'Color', valores: ['Camel'] }] },
  ];
  const productos = Tienda.catalogo.normalizarCatalogo(crudos);
  const buscar = (busqueda) => Array.from(
    Tienda.catalogo.filtrar(productos, { busqueda, categorias: [{ id: 'hogar', nombre: 'Casa y decoración' }] }), (p) => p.id);

  test('no distingue plural ni género', () => {
    assert.deepEqual(buscar('gorros'), ['gorro']);
    assert.deepEqual(buscar('gorra'), ['gorro']);
    assert.deepEqual(buscar('MANTAS'), ['manta']);
  });
  test('encuentra por color, palabra clave y nombre de la categoría', () => {
    assert.deepEqual(buscar('rojo'), ['oso']);
    assert.deepEqual(buscar('azules'), ['oso']);
    assert.deepEqual(buscar('manta terracota'), ['manta']);
    assert.deepEqual(buscar('peluches'), ['oso']);
    assert.deepEqual(buscar('decoración'), ['manta']);
  });
  test('no confunde palabras parecidas', () => {
    assert.deepEqual(buscar('cama'), []);
    assert.deepEqual(buscar('gorro rojo'), []);
  });
});

describe('precio según la opción', () => {
  const manta = Tienda.catalogo.normalizarProducto({
    id: 'm', nombre: 'Manta', precio: 320000,
    opciones: [
      { nombre: 'Tamaño', valores: ['Individual', 'Doble'], precios: { Doble: 480000, Enorme: 1 } },
      { nombre: 'Color', valores: ['Crema'], tonos: { Crema: '#efe1c3', Otro: '#000000' }, guia: ['Crema: natural', ''] },
    ],
  });
  test('cobra el valor elegido y, si no tiene precio propio, el del producto', () => {
    assert.equal(Tienda.catalogo.precioDeSeleccion(manta, { Tamaño: 'Doble' }), 480000);
    assert.equal(Tienda.catalogo.precioDeSeleccion(manta, { Tamaño: 'Individual' }), 320000);
    assert.equal(Tienda.catalogo.precioDeSeleccion(manta, {}), 320000);
  });
  test('antes de elegir muestra el menor y avisa que varía', () => {
    assert.deepEqual({ ...Tienda.catalogo.precioInicial(manta) }, { precio: 320000, varia: true });
    assert.deepEqual({ ...Tienda.catalogo.precioInicial(bolso) }, { precio: 95000, varia: false });
    assert.deepEqual({ ...Tienda.catalogo.precioInicial(luna) }, { precio: null, varia: false });
  });
  test('llega al carrito, al total y sobrevive a la sincronización', () => {
    const items = Tienda.carrito.agregar([], manta, { Tamaño: 'Doble', Color: 'Crema' }, 2);
    assert.equal(Tienda.carrito.total(items), 960000);
    assert.equal(Tienda.carrito.sincronizar(items, [manta])[0].precio, 480000);
  });
  test('descarta tonos, precios y guías que no corresponden', () => {
    assert.deepEqual(Object.keys(manta.opciones[0].precios), ['Doble']);
    assert.deepEqual(Object.keys(manta.opciones[1].tonos), ['Crema']);
    assert.equal(manta.opciones[1].guia.length, 1);
  });
});

describe('deshacer en el carrito', () => {
  const dos = Tienda.carrito.agregar(Tienda.carrito.agregar([], bolso, { Color: 'Beige' }, 1), gorro, {}, 2);
  const claves = (items) => Array.from(items, (i) => i.clave + '×' + i.cantidad);

  test('devuelve la pieza quitada a su lugar', () => {
    const sinBolso = Tienda.carrito.quitar(dos, dos[0].clave);
    assert.deepEqual(claves(Tienda.carrito.restaurar(sinBolso, dos)), claves(dos));
    assert.deepEqual(claves(Tienda.carrito.restaurar([], dos)), claves(dos));
  });
  test('respeta lo que cambió después de quitar', () => {
    let items = Tienda.carrito.quitar(dos, dos[0].clave);
    items = Tienda.carrito.cambiarCantidad(items, 'gorro', 5);
    items = Tienda.carrito.agregar(items, luna, {}, 1);
    assert.deepEqual(claves(Tienda.carrito.restaurar(items, dos)), ['bolso|Color=Beige×1', 'gorro×5', 'luna×1']);
  });
});

describe('formato de WhatsApp en pantalla', () => {
  const partir = (texto) => Array.from(Tienda.pedido.partirFormato(texto), (t) => [t.texto, t.estilo]);
  test('separa negrita, cursiva y texto normal sin perder nada', () => {
    assert.deepEqual(partir('*Total:* $ 10\n_(sin envío)_'), [['Total:', 'negrita'], [' $ 10\n', ''], ['(sin envío)', 'cursiva']]);
  });
  test('un asterisco suelto o un texto vacío se dejan como están', () => {
    assert.deepEqual(partir('2 * 3'), [['2 * 3', '']]);
    assert.deepEqual(partir(''), []);
  });
});

describe('nombre tejido', () => {
  const { tejer, repartir } = Tienda.tejido;
  const llenos = (nombre) => tejer(nombre).filas.flat().filter(Boolean).length;

  test('todas las filas miden lo mismo y el ancho es impar', () => {
    ['Hebra', 'Niño', 'Tejidos de la Abuela', 'I', 'Electrodomésticos'].forEach((nombre) => {
      const patron = tejer(nombre);
      assert.equal(patron.alto, patron.filas.length);
      assert.equal(patron.ancho % 2, 1);
      assert.ok(patron.filas.every((fila) => fila.length === patron.ancho), nombre);
    });
  });
  test('reparte las palabras en renglones sin partirlas', () => {
    assert.deepEqual([...repartir('Tejidos de la Abuela')], ['TEJIDOS', 'DE LA', 'ABUELA']);
    assert.deepEqual([...repartir('Electrodomésticos')], ['ELECTRODOMÉSTICOS']);
  });
  test('distingue la eñe y las tildes', () => {
    assert.ok(llenos('Año') > llenos('Ano'));
    assert.equal(tejer('Año').alto, tejer('Ano').alto + 2);
  });
  test('un nombre vacío o con signos desconocidos no rompe la portada', () => {
    assert.ok(tejer('').alto > 0);
    assert.deepEqual(tejer('Hebra ★').filas, tejer('Hebra').filas);
  });
});

describe('ilustraciones', () => {
  test('los archivos publicados son los que dibuja el generador', () => {
    Object.entries(dibujar()).forEach(([nombre, svg]) => {
      assert.equal(readFileSync(join(RAIZ, 'imagenes', nombre), 'utf8'), svg, nombre + ': ejecuta npm run ilustraciones');
    });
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

describe('ubicación GPS en fotos', () => {
  // Bloque TIFF mínimo: IFD0 con (opcional) puntero GPS; el IFD GPS con (opcional) latitud.
  function tiff({ conGps = true, conLatitud = true, bigEndian = false } = {}) {
    const b = Buffer.alloc(64);
    const u16 = (v, o) => (bigEndian ? b.writeUInt16BE(v, o) : b.writeUInt16LE(v, o));
    const u32 = (v, o) => (bigEndian ? b.writeUInt32BE(v, o) : b.writeUInt32LE(v, o));
    b.write(bigEndian ? 'MM' : 'II', 0, 'latin1');
    u16(42, 2);
    u32(8, 4); // IFD0 en el byte 8
    u16(1, 8); // una entrada
    u16(conGps ? 0x8825 : 0x010f, 10); // GPSInfo o Make
    u16(4, 12);
    u32(1, 14);
    u32(26, 18); // IFD GPS en el byte 26
    u16(1, 26);
    u16(conLatitud ? 0x0002 : 0x0000, 28); // latitud o solo la versión
    return b;
  }
  const jpeg = (t) => {
    const app1 = Buffer.concat([Buffer.from('Exif\0\0', 'latin1'), t]);
    const largo = Buffer.alloc(2);
    largo.writeUInt16BE(app1.length + 2);
    return Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe1]), largo, app1, Buffer.from([0xff, 0xda, 0, 2, 0xff, 0xd9])]);
  };
  const fragmento = (tipo, datos, le) => {
    const largo = Buffer.alloc(4);
    if (le) largo.writeUInt32LE(datos.length); else largo.writeUInt32BE(datos.length);
    return le ? Buffer.concat([Buffer.from(tipo, 'latin1'), largo, datos]) : Buffer.concat([largo, Buffer.from(tipo, 'latin1'), datos, Buffer.alloc(4)]);
  };

  test('detecta la latitud en un JPEG (little y big endian)', () => {
    assert.equal(tieneUbicacionGps(jpeg(tiff())), true);
    assert.equal(tieneUbicacionGps(jpeg(tiff({ bigEndian: true }))), true);
  });

  test('no avisa si no hay GPS o si el bloque GPS no trae coordenadas', () => {
    assert.equal(tieneUbicacionGps(jpeg(tiff({ conGps: false }))), false);
    assert.equal(tieneUbicacionGps(jpeg(tiff({ conLatitud: false }))), false);
    assert.equal(tieneUbicacionGps(Buffer.from([0xff, 0xd8, 0xff, 0xda, 0, 2, 0xff, 0xd9])), false);
  });

  test('detecta la latitud en PNG y WebP', () => {
    const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), fragmento('eXIf', tiff()), fragmento('IEND', Buffer.alloc(0))]);
    assert.equal(tieneUbicacionGps(png), true);
    const exif = fragmento('EXIF', tiff(), true);
    const riff = Buffer.concat([Buffer.from('RIFF', 'latin1'), Buffer.alloc(4), Buffer.from('WEBP', 'latin1'), exif]);
    assert.equal(tieneUbicacionGps(riff), true);
  });

  test('un archivo dañado o de otro tipo no rompe la validación', () => {
    assert.equal(tieneUbicacionGps(Buffer.from('<svg></svg>')), false);
    assert.equal(tieneUbicacionGps(jpeg(tiff()).subarray(0, 20)), false);
  });
});
