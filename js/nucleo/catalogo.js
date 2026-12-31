/**
 * Catálogo: normaliza los productos escritos en datos/productos.js
 * (rellena valores por defecto, descarta entradas inválidas) y ofrece
 * filtrado y búsqueda. Lógica pura, sin DOM.
 */
(function (Tienda) {
  'use strict';

  const DISPONIBILIDADES = {
    disponible: 'Disponible',
    'a-pedido': 'Se hace a pedido',
    agotado: 'Agotado',
  };

  function aNumeroONulo(valor) {
    if (valor === null || valor === undefined || valor === '') return null;
    const numero = Number(valor);
    return Number.isFinite(numero) && numero >= 0 ? numero : null;
  }

  function aTexto(valor) {
    return String(valor ?? '').trim();
  }

  const tienePropia = (objeto, clave) => Object.prototype.hasOwnProperty.call(objeto, clave);

  /**
   * Dato propio de cada valor de una opción: su foto, su tono o su precio
   * ("Rosa palo" → "bolso-rosa-palo.svg"). Ignora valores que no existen.
   */
  function porValor(datos, valores, limpiar) {
    const limpios = {};
    if (!datos || typeof datos !== 'object') return limpios;
    valores.forEach((valor) => {
      const dato = tienePropia(datos, valor) ? limpiar(datos[valor]) : null;
      if (dato !== null && dato !== '') limpios[valor] = dato;
    });
    return limpios;
  }

  const aTono = (valor) => (/^#[0-9a-f]{6}$/i.test(aTexto(valor)) ? aTexto(valor) : '');

  function normalizarOpciones(opciones) {
    if (!Array.isArray(opciones)) return [];
    return opciones
      .filter((o) => o && typeof o === 'object' && aTexto(o.nombre) && Array.isArray(o.valores))
      .map((o) => {
        const valores = o.valores.map(aTexto).filter(Boolean);
        return {
          nombre: aTexto(o.nombre),
          valores,
          fotos: porValor(o.fotos, valores, aTexto),
          tonos: porValor(o.tonos, valores, aTono),
          precios: porValor(o.precios, valores, aNumeroONulo),
          guia: Array.isArray(o.guia) ? o.guia.map(aTexto).filter(Boolean) : [],
        };
      })
      .filter((o) => o.valores.length > 0);
  }

  function normalizarProducto(crudo) {
    const precio = aNumeroONulo(crudo.precio);
    const precioAntes = aNumeroONulo(crudo.precioAntes);
    return {
      id: aTexto(crudo.id),
      nombre: aTexto(crudo.nombre),
      categoria: aTexto(crudo.categoria),
      precio,
      // Solo tiene sentido un "precio anterior" si es mayor que el actual.
      precioAntes: precio !== null && precioAntes !== null && precioAntes > precio ? precioAntes : null,
      descripcion: aTexto(crudo.descripcion),
      imagenes: Array.isArray(crudo.imagenes) ? crudo.imagenes.map(aTexto).filter(Boolean) : [],
      opciones: normalizarOpciones(crudo.opciones),
      disponibilidad: DISPONIBILIDADES[crudo.disponibilidad] ? crudo.disponibilidad : 'disponible',
      tiempoElaboracion: aTexto(crudo.tiempoElaboracion),
      medidas: aTexto(crudo.medidas),
      materiales: aTexto(crudo.materiales),
      destacado: Boolean(crudo.destacado),
      etiquetas: Array.isArray(crudo.etiquetas) ? crudo.etiquetas.map(aTexto).filter(Boolean) : [],
      palabrasClave: Array.isArray(crudo.palabrasClave) ? crudo.palabrasClave.map(aTexto).filter(Boolean) : [],
    };
  }

  /** Devuelve solo productos válidos (con id y nombre) y sin ids repetidos. */
  function normalizarCatalogo(lista) {
    if (!Array.isArray(lista)) return [];
    const vistos = new Set();
    return lista
      .filter((p) => p && typeof p === 'object')
      .map(normalizarProducto)
      .filter((p) => {
        if (!p.id || !p.nombre || vistos.has(p.id)) return false;
        vistos.add(p.id);
        return true;
      });
  }

  /** Raíz aproximada de una palabra: "gorros", "gorra" y "gorro" → "gorr"; "azules" → "azul". */
  function raiz(palabra) {
    const corta = palabra.replace(/(es|s)$/, '').replace(/[aoe]$/, '');
    return corta.length >= 3 ? corta : palabra;
  }

  /** Todo lo que un cliente podría escribir para encontrar la pieza, incluidos sus colores y tallas. */
  function textoBuscable(producto, nombresCategoria) {
    return Tienda.util.normalizarTexto([
      producto.nombre, producto.descripcion, producto.materiales, producto.categoria,
      nombresCategoria[producto.categoria] || '',
      ...producto.etiquetas, ...producto.palabrasClave,
      ...producto.opciones.flatMap((o) => o.valores),
    ].join(' '));
  }

  /**
   * Filtra por categoría ("todas" = sin filtro) y por texto libre: sin tildes, por
   * palabras, y sin distinguir plural ni género. `categorias` (la lista de config.js)
   * es opcional y permite buscar por el nombre visible de la categoría.
   */
  function filtrar(productos, criterio) {
    const categoria = (criterio && criterio.categoria) || 'todas';
    const palabras = Tienda.util.normalizarTexto((criterio && criterio.busqueda) || '').split(/\s+/).filter(Boolean);
    const nombresCategoria = {};
    ((criterio && criterio.categorias) || []).forEach((c) => { nombresCategoria[c.id] = c.nombre; });
    return productos.filter((p) => {
      if (categoria !== 'todas' && p.categoria !== categoria) return false;
      if (palabras.length === 0) return true;
      const texto = textoBuscable(p, nombresCategoria);
      const raices = new Set(texto.split(/[^a-z0-9]+/).filter(Boolean).map(raiz));
      return palabras.every((palabra) => texto.includes(palabra) || raices.has(raiz(palabra)));
    });
  }

  /** Categorías de config.js que tienen al menos un producto, con su conteo. */
  function categoriasConProductos(categoriasConfig, productos) {
    const conteo = {};
    productos.forEach((p) => { conteo[p.categoria] = (conteo[p.categoria] || 0) + 1; });
    return (Array.isArray(categoriasConfig) ? categoriasConfig : [])
      .filter((c) => c && c.id && conteo[c.id] > 0)
      .map((c) => ({ id: String(c.id), nombre: String(c.nombre || c.id), icono: String(c.icono || ''), cantidad: conteo[c.id] }));
  }

  function destacados(productos) {
    return productos.filter((p) => p.destacado && p.disponibilidad !== 'agotado');
  }

  function buscarPorId(productos, id) {
    return productos.find((p) => p.id === id) || null;
  }

  /** Foto que corresponde a lo que eligió el cliente; si no hay una propia, la principal. */
  function fotoDeSeleccion(producto, seleccion) {
    const elegido = seleccion || {};
    for (const opcion of producto.opciones || []) {
      const valor = elegido[opcion.nombre];
      if (opcion.fotos && tienePropia(opcion.fotos, valor)) return opcion.fotos[valor];
    }
    return (producto.imagenes && producto.imagenes[0]) || '';
  }

  /** Precio de lo que eligió el cliente: el del valor (una manta doble) o el del producto. */
  function precioDeSeleccion(producto, seleccion) {
    const elegido = seleccion || {};
    for (const opcion of producto.opciones || []) {
      const valor = elegido[opcion.nombre];
      if (opcion.precios && tienePropia(opcion.precios, valor)) return opcion.precios[valor];
    }
    return producto.precio;
  }

  /** Precio antes de elegir: el más bajo, y si hay otros más altos ("Desde $ 320.000"). */
  function precioInicial(producto) {
    const conPrecios = (producto.opciones || []).find((o) => Object.keys(o.precios || {}).length);
    if (!conPrecios) return { precio: producto.precio, varia: false };
    const precios = conPrecios.valores
      .map((valor) => precioDeSeleccion(producto, { [conPrecios.nombre]: valor }))
      .filter((precio) => precio !== null);
    const menor = Math.min(...precios);
    return { precio: menor, varia: precios.some((precio) => precio !== menor) };
  }

  function nombreDisponibilidad(clave) {
    return DISPONIBILIDADES[clave] || DISPONIBILIDADES.disponible;
  }

  Tienda.catalogo = {
    DISPONIBILIDADES,
    normalizarProducto,
    normalizarCatalogo,
    filtrar,
    categoriasConProductos,
    destacados,
    buscarPorId,
    fotoDeSeleccion,
    precioDeSeleccion,
    precioInicial,
    nombreDisponibilidad,
  };
})(window.Tienda = window.Tienda || {});
