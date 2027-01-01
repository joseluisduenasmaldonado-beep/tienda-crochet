/**
 * Valida datos/config.js y datos/productos.js y reporta los problemas en
 * español, con número de línea cuando es un error de sintaxis.
 *
 * Uso:  node herramientas/validar.mjs   (o doble clic en VALIDAR.cmd)
 * Sale con código 1 si hay errores, 0 si todo está bien.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { tieneUbicacionGps } from './ubicacion-fotos.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CARPETA_FOTOS = join(RAIZ, 'imagenes', 'productos');
const TAMANO_FOTO_AVISO = 600 * 1024; // 600 KB
const DISPONIBILIDADES = ['disponible', 'a-pedido', 'agotado'];
const ETIQUETAS = ['nuevo', 'oferta', 'personalizable'];

const errores = [];
const avisos = [];
const error = (texto) => errores.push(texto);
const aviso = (texto) => avisos.push(texto);

/* ------------------------------------------------------------------ carga */

function traducirSintaxis(mensaje) {
  if (/Unexpected token|Unexpected identifier|Unexpected string|Unexpected number/.test(mensaje)) {
    return 'Hay algo fuera de lugar cerca de esa línea: revisa que no falte una coma al final de la línea anterior, que las comillas abran y cierren, y que no sobre ni falte una llave } o un corchete ].';
  }
  if (/Invalid or unexpected token/.test(mensaje)) {
    return 'Hay una comilla sin cerrar o un carácter raro cerca de esa línea.';
  }
  if (/Unexpected end of input|missing \) after argument list/.test(mensaje)) {
    return 'El archivo termina antes de tiempo: falta cerrar una llave }, un corchete ] o un paréntesis ).';
  }
  return mensaje;
}

function cargarArchivoDeDatos(nombreRelativo, variableEsperada) {
  const ruta = join(RAIZ, nombreRelativo);
  if (!existsSync(ruta)) {
    error(`No existe el archivo ${nombreRelativo}.`);
    return undefined;
  }
  const codigo = readFileSync(ruta, 'utf8');
  const sandbox = { window: {}, console };
  vm.createContext(sandbox);
  try {
    new vm.Script(codigo, { filename: nombreRelativo }).runInContext(sandbox, { timeout: 2000 });
  } catch (excepcion) {
    const coincidencia = /:(\d+)\n/.exec(String(excepcion.stack || ''));
    const linea = coincidencia ? ` en la línea ${coincidencia[1]}` : '';
    error(`${nombreRelativo}${linea}: ${traducirSintaxis(String(excepcion.message))}`);
    return undefined;
  }
  const valor = sandbox.window[variableEsperada];
  if (valor === undefined) {
    error(`${nombreRelativo} debe empezar con "window.${variableEsperada} = " y no se encontró esa línea.`);
  }
  return valor;
}

/* ------------------------------------------------------------ validaciones */

const esTexto = (v) => typeof v === 'string';
const esTextoNoVacio = (v) => typeof v === 'string' && v.trim() !== '';
const esColorHex = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(v ?? ''));
/** Contraste WCAG entre dos colores hexadecimales: 4,5 es el mínimo para leer texto normal. */
function contraste(a, b) {
  const [claro, oscuro] = [a, b].map((color) => {
    const hex = color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color;
    const [r, g, az] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * az;
  }).sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}
const esUrl = (v) => /^https?:\/\/\S+$/i.test(String(v ?? ''));

function validarConfig(config) {
  if (!config || typeof config !== 'object') {
    error('datos/config.js: la configuración no es un bloque { ... } válido.');
    return;
  }

  if (!config.negocio || !esTextoNoVacio(config.negocio.nombre)) {
    error('config.js → negocio.nombre: escribe el nombre de la tienda entre comillas.');
  }

  const demostracion = config.demostracion || {};
  if (demostracion.activa !== undefined && typeof demostracion.activa !== 'boolean') {
    error('config.js → demostracion.activa: debe ser true o false (sin comillas).');
  }
  const esDemostracion = demostracion.activa === true;
  if (esDemostracion) {
    aviso('config.js → demostracion.activa: la página está en modo demostración y los pedidos no se envían. En una tienda real escribe false.');
  }

  const numero = config.whatsapp && config.whatsapp.numero;
  const digitos = String(numero ?? '').replace(/\D/g, '');
  if (!esTextoNoVacio(numero)) {
    if (!esDemostracion) error('config.js → whatsapp.numero: falta el número. Ejemplo: "573001234567".');
  } else if (String(numero) !== digitos) {
    error(`config.js → whatsapp.numero: escríbelo solo con dígitos, sin +, espacios ni guiones. Debería quedar "${digitos}".`);
  } else if (digitos.length < 8 || digitos.length > 15) {
    error(`config.js → whatsapp.numero: "${numero}" tiene ${digitos.length} dígitos; un número con indicativo tiene entre 8 y 15.`);
  } else if (digitos.length === 10 && digitos.startsWith('3')) {
    aviso(`config.js → whatsapp.numero: "${numero}" parece un celular colombiano sin indicativo. Si es así, debería ser "57${numero}".`);
  }
  if (numero === '573001234567') {
    aviso('config.js → whatsapp.numero: sigue siendo el número de ejemplo. Cámbialo por el tuyo antes de publicar.');
  }

  if (config.redes && typeof config.redes === 'object') {
    for (const [red, url] of Object.entries(config.redes)) {
      if (esTextoNoVacio(url) && !esUrl(url)) {
        error(`config.js → redes.${red}: debe ser una dirección completa que empiece por https:// (o "" si no tienes).`);
      }
    }
  }

  const moneda = config.moneda || {};
  if (!/^[A-Z]{3}$/.test(String(moneda.codigo ?? ''))) {
    error('config.js → moneda.codigo: debe ser un código de 3 letras mayúsculas, por ejemplo "COP" o "MXN".');
  } else {
    try {
      new Intl.NumberFormat(moneda.locale || 'es-CO', { style: 'currency', currency: moneda.codigo });
    } catch {
      error(`config.js → moneda: el código "${moneda.codigo}" o el locale "${moneda.locale}" no son válidos.`);
    }
  }
  if (moneda.decimales !== undefined && ![0, 1, 2].includes(moneda.decimales)) {
    error('config.js → moneda.decimales: debe ser 0, 1 o 2 (sin comillas).');
  }

  if (!Array.isArray(config.categorias) || config.categorias.length === 0) {
    error('config.js → categorias: debe haber al menos una categoría entre corchetes [ ... ].');
  } else {
    const ids = new Set();
    config.categorias.forEach((c, i) => {
      if (!c || !esTextoNoVacio(c.id)) error(`config.js → categorias, posición ${i + 1}: falta el "id".`);
      else if (!/^[a-z0-9-]+$/.test(c.id)) error(`config.js → categorias → "${c.id}": el id solo puede tener minúsculas, números y guiones (sin tildes ni espacios).`);
      else if (ids.has(c.id)) error(`config.js → categorias: el id "${c.id}" está repetido.`);
      else ids.add(c.id);
      if (c && !esTextoNoVacio(c.nombre)) error(`config.js → categorias → "${c && c.id}": falta el "nombre".`);
    });
  }

  if (config.colores && typeof config.colores === 'object') {
    for (const [clave, valor] of Object.entries(config.colores)) {
      if (!esColorHex(valor)) error(`config.js → colores.${clave}: "${valor}" no es un color válido. Usa el formato "#rrggbb", por ejemplo "#c4655a".`);
    }
    const { texto, portada } = config.colores;
    if (esColorHex(texto) && esColorHex(portada) && contraste(texto, portada) < 4.5) {
      aviso('config.js → colores.portada: el texto casi no se lee sobre ese color. Elige un tono más claro.');
    }
  }

  ['portada', 'sobreMi'].forEach((seccion) => {
    const archivo = config[seccion] && config[seccion].imagen;
    if (esTextoNoVacio(archivo) && !existsSync(join(RAIZ, 'imagenes', archivo))) {
      error(`config.js → ${seccion}.imagen: no encuentro el archivo imagenes/${archivo}. Revisa el nombre exacto (mayúsculas incluidas).`);
    }
  });

  const urlPublicada = config.publicacion && config.publicacion.url;
  if (esTextoNoVacio(urlPublicada) && !esUrl(urlPublicada)) {
    error('config.js → publicacion.url: debe empezar por https:// (ej. "https://hebra.netlify.app") o quedar "".');
  }

  const creditos = config.desarrollo;
  if (creditos && esTextoNoVacio(creditos.enlace) && !/^https:\/\/\S+$/i.test(creditos.enlace)) {
    error('config.js → desarrollo.enlace: debe empezar por https:// o quedar "".');
  }

  if (Array.isArray(config.preguntas)) {
    config.preguntas.forEach((p, i) => {
      if (!p || !esTextoNoVacio(p.pregunta) || !esTextoNoVacio(p.respuesta)) {
        error(`config.js → preguntas, posición ${i + 1}: cada pregunta necesita "pregunta" y "respuesta".`);
      }
    });
  }
}

function listarFotosReales() {
  if (!existsSync(CARPETA_FOTOS)) return new Map();
  return new Map(readdirSync(CARPETA_FOTOS).map((nombre) => [nombre, statSync(join(CARPETA_FOTOS, nombre)).size]));
}

function validarProductos(productos, config) {
  if (!Array.isArray(productos)) {
    error('datos/productos.js: el catálogo debe ser una lista entre corchetes [ ... ].');
    return { cantidad: 0 };
  }
  if (productos.length === 0) aviso('datos/productos.js: el catálogo está vacío.');

  const categoriasValidas = new Set(Array.isArray(config?.categorias) ? config.categorias.map((c) => c && c.id).filter(Boolean) : []);
  const fotosReales = listarFotosReales();
  const fotosRealesMinusculas = new Map([...fotosReales.keys()].map((n) => [n.toLowerCase(), n]));
  const ids = new Set();
  const fotosUsadas = new Set();

  function validarFoto(nombre, donde) {
    if (!esTextoNoVacio(nombre)) { error(`${donde}: hay una foto sin nombre.`); return; }
    if (/^(https?:)?\/\//i.test(nombre)) return; // URL externa: no se valida en disco
    if (fotosUsadas.has(nombre)) return; // ya revisada
    fotosUsadas.add(nombre);
    if (fotosReales.has(nombre)) {
      if (fotosReales.get(nombre) > TAMANO_FOTO_AVISO) {
        aviso(`${donde}: la foto "${nombre}" pesa ${Math.round(fotosReales.get(nombre) / 1024)} KB; conviene reducirla a menos de 300 KB para que cargue rápido en celulares.`);
      }
    } else if (fotosRealesMinusculas.has(nombre.toLowerCase())) {
      error(`${donde}: la foto "${nombre}" existe pero con otras mayúsculas/minúsculas ("${fotosRealesMinusculas.get(nombre.toLowerCase())}"). En internet eso cuenta como otro archivo: escribe el nombre exactamente igual.`);
    } else {
      error(`${donde}: no encuentro la foto imagenes/productos/${nombre}.`);
    }
    if (/[^a-z0-9._-]/.test(nombre)) {
      aviso(`${donde}: la foto "${nombre}" tiene espacios, tildes o mayúsculas. Funciona, pero es más seguro usar solo minúsculas, números y guiones.`);
    }
  }

  productos.forEach((p, i) => {
    const donde = `productos.js → producto ${i + 1}${p && p.nombre ? ` ("${p.nombre}")` : ''}`;
    if (!p || typeof p !== 'object') { error(`${donde}: no es un bloque { ... } válido.`); return; }

    if (!esTextoNoVacio(p.id)) error(`${donde}: falta el "id".`);
    else if (!/^[a-z0-9-]+$/.test(p.id)) error(`${donde}: el id "${p.id}" solo puede tener minúsculas, números y guiones (sin tildes ni espacios).`);
    else if (ids.has(p.id)) error(`${donde}: el id "${p.id}" ya lo usa otro producto; cada id debe ser único.`);
    else ids.add(p.id);

    if (!esTextoNoVacio(p.nombre)) error(`${donde}: falta el "nombre".`);

    if (!esTextoNoVacio(p.categoria)) error(`${donde}: falta la "categoria".`);
    else if (categoriasValidas.size && !categoriasValidas.has(p.categoria)) {
      error(`${donde}: la categoría "${p.categoria}" no existe en config.js. Opciones: ${[...categoriasValidas].join(', ')}.`);
    }

    if (p.precio !== null && p.precio !== undefined) {
      if (typeof p.precio !== 'number' || !Number.isFinite(p.precio) || p.precio < 0) {
        error(`${donde}: el precio debe ser un número sin comillas ni puntos (ej. 95000) o null para "consultar precio".`);
      }
    }
    if (p.precioAntes !== null && p.precioAntes !== undefined) {
      if (typeof p.precioAntes !== 'number' || !Number.isFinite(p.precioAntes)) {
        error(`${donde}: precioAntes debe ser un número sin comillas o null.`);
      } else if (typeof p.precio === 'number' && p.precioAntes <= p.precio) {
        aviso(`${donde}: precioAntes (${p.precioAntes}) no es mayor que el precio (${p.precio}); no se mostrará tachado.`);
      }
    }

    if (p.imagenes !== undefined && !Array.isArray(p.imagenes)) {
      error(`${donde}: "imagenes" debe ser una lista entre corchetes, por ejemplo ["foto-1.jpg"].`);
    } else if (Array.isArray(p.imagenes)) {
      if (p.imagenes.length === 0) aviso(`${donde}: no tiene fotos; se mostrará el marcador "Foto en camino".`);
      p.imagenes.forEach((nombre) => validarFoto(nombre, donde));
    }

    if (p.opciones !== undefined && !Array.isArray(p.opciones)) {
      error(`${donde}: "opciones" debe ser una lista [ ... ] (o [] si no aplica).`);
    } else if (Array.isArray(p.opciones)) {
      p.opciones.forEach((o, j) => {
        if (!o || !esTextoNoVacio(o.nombre) || !Array.isArray(o.valores) || o.valores.length === 0) {
          error(`${donde}: la opción ${j + 1} necesita "nombre" y una lista "valores" con al menos un valor.`);
          return;
        }
        Object.entries(o.fotos || {}).forEach(([valor, nombre]) => {
          if (!o.valores.includes(valor)) error(`${donde}: en "fotos" de ${o.nombre} aparece "${valor}", que no está en sus valores (${o.valores.join(', ')}).`);
          validarFoto(nombre, donde);
        });
        ['tonos', 'precios'].forEach((campo) => Object.keys(o[campo] || {}).forEach((valor) => {
          if (!o.valores.includes(valor)) error(`${donde}: en "${campo}" de ${o.nombre} aparece "${valor}", que no está en sus valores (${o.valores.join(', ')}).`);
        }));
        Object.entries(o.tonos || {}).forEach(([valor, tono]) => {
          if (!/^#[0-9a-f]{6}$/i.test(tono)) error(`${donde}: el tono de "${valor}" debe ser un código como "#d9bf97".`);
        });
        Object.entries(o.precios || {}).forEach(([valor, precio]) => {
          if (typeof precio !== 'number' || !Number.isFinite(precio) || precio < 0) error(`${donde}: el precio de "${valor}" debe ser un número sin comillas ni puntos (ej. 480000).`);
        });
        if (o.guia !== undefined && !(Array.isArray(o.guia) && o.guia.every(esTextoNoVacio))) error(`${donde}: "guia" de ${o.nombre} debe ser una lista de textos, por ejemplo ["S: pecho de 84 a 88 cm"].`);
      });
    }

    if (Array.isArray(p.opciones) && p.opciones.filter((o) => o && o.precios).length > 1) {
      error(`${donde}: solo una opción puede llevar "precios"; con dos no se sabría cuál cobrar.`);
    }

    if (p.palabrasClave !== undefined && !(Array.isArray(p.palabrasClave) && p.palabrasClave.every(esTextoNoVacio))) {
      error(`${donde}: "palabrasClave" debe ser una lista de textos, por ejemplo ["saco", "suéter"].`);
    }

    if (p.disponibilidad === 'a-pedido' && !esTextoNoVacio(p.tiempoElaboracion)) {
      aviso(`${donde}: se hace a pedido y no dice cuánto tarda; llena "tiempoElaboracion".`);
    }

    if (p.disponibilidad !== undefined && !DISPONIBILIDADES.includes(p.disponibilidad)) {
      error(`${donde}: disponibilidad "${p.disponibilidad}" no es válida. Usa "disponible", "a-pedido" o "agotado".`);
    }

    if (p.destacado !== undefined && typeof p.destacado !== 'boolean') {
      error(`${donde}: "destacado" debe ser true o false (sin comillas).`);
    }

    if (p.etiquetas !== undefined) {
      if (!Array.isArray(p.etiquetas)) error(`${donde}: "etiquetas" debe ser una lista, por ejemplo ["nuevo"] o [].`);
      else p.etiquetas.forEach((e) => {
        if (!ETIQUETAS.includes(e)) aviso(`${donde}: la etiqueta "${e}" no es de las conocidas (${ETIQUETAS.join(', ')}); se mostrará sin color especial.`);
      });
    }

    ['descripcion', 'tiempoElaboracion', 'medidas', 'materiales'].forEach((campo) => {
      if (p[campo] !== undefined && !esTexto(p[campo])) error(`${donde}: "${campo}" debe ir entre comillas.`);
    });
  });

  for (const nombre of fotosReales.keys()) {
    if (!fotosUsadas.has(nombre)) aviso(`La foto imagenes/productos/${nombre} no la usa ningún producto (puedes borrarla o asignarla).`);
  }

  return { cantidad: productos.length, categoriasUsadas: new Set(productos.map((p) => p && p.categoria)).size };
}

/* ------------------------------------------------------------- privacidad */

// Las fotos del celular pueden guardar dónde se tomaron. Publicadas, revelan la casa o el taller.
function validarUbicacionFotos() {
  const carpetas = [join(RAIZ, 'imagenes'), CARPETA_FOTOS];
  for (const carpeta of carpetas) {
    if (!existsSync(carpeta)) continue;
    for (const entrada of readdirSync(carpeta, { withFileTypes: true })) {
      if (!entrada.isFile() || !/\.(jpe?g|png|webp)$/i.test(entrada.name)) continue;
      const ruta = join(carpeta, entrada.name);
      let contenido;
      try {
        contenido = readFileSync(ruta);
      } catch {
        continue; // se borró o no se puede leer: no hay nada que publicar
      }
      if (tieneUbicacionGps(contenido)) {
        const relativa = ruta.slice(RAIZ.length + 1).replace(/\\/g, '/');
        error(`La foto ${relativa} guarda la ubicación GPS donde se tomó (se vería en internet). Quítala así: clic derecho en la foto → Propiedades → Detalles → "Quitar propiedades e información personal" → "Crear una copia...", y usa la copia. Para que no vuelva a pasar, desactiva "Guardar ubicación" en la cámara del celular.`);
      }
    }
  }
}

/* ---------------------------------------------------------------- reporte */

const config = cargarArchivoDeDatos('datos/config.js', 'TIENDA_CONFIG');
const productos = cargarArchivoDeDatos('datos/productos.js', 'TIENDA_PRODUCTOS');
if (config !== undefined) validarConfig(config);
const resumen = productos !== undefined ? validarProductos(productos, config) : { cantidad: 0 };
validarUbicacionFotos();

console.log('');
console.log('══════════════════════════════════════════════════');
console.log('  VALIDACIÓN DE LA TIENDA');
console.log('══════════════════════════════════════════════════');
if (errores.length) {
  console.log(`\n✖ ${errores.length} ERROR${errores.length > 1 ? 'ES' : ''} (la página no se verá bien hasta corregirlos):\n`);
  errores.forEach((e) => console.log('   ✖ ' + e));
}
if (avisos.length) {
  console.log(`\n⚠ ${avisos.length} AVISO${avisos.length > 1 ? 'S' : ''} (no rompen nada, pero conviene revisarlos):\n`);
  avisos.forEach((a) => console.log('   ⚠ ' + a));
}
if (!errores.length) {
  console.log(`\n✔ Todo en orden: ${resumen.cantidad} producto(s) en ${resumen.categoriasUsadas || 0} categoría(s).`);
  console.log('  Puedes abrir la página (ABRIR.cmd) o publicarla (docs/GUIA-PUBLICAR.md).');
}
console.log('');
process.exit(errores.length ? 1 : 0);
