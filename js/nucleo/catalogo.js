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

  /** Foto de cada valor ("Rosa palo" → "bolso-rosa-palo.svg"); ignora valores que no existen. */
  function normalizarFotos(fotos, valores) {
    const limpias = {};
    if (!fotos || typeof fotos !== 'object') return limpias;
    valores.forEach((valor) => {
      const foto = tienePropia(fotos, valor) ? aTexto(fotos[valor]) : '';
      if (foto) limpias[valor] = foto;
    });
    return limpias;
  }

  function normalizarOpciones(opciones) {
    if (!Array.isArray(opciones)) return [];
    return opciones
      .filter((o) => o && typeof o === 'object' && aTexto(o.nombre) && Array.isArray(o.valores))
      .map((o) => {
        const valores = o.valores.map(aTexto).filter(Boolean);
        return { nombre: aTexto(o.nombre), valores, fotos: normalizarFotos(o.fotos, valores) };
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

  /** Filtra por categoría ("todas" = sin filtro) y por texto libre (sin tildes, por palabras). */
  function filtrar(productos, criterio) {
    const categoria = (criterio && criterio.categoria) || 'todas';
    const palabras = Tienda.util.normalizarTexto((criterio && criterio.busqueda) || '').split(/\s+/).filter(Boolean);
    return productos.filter((p) => {
      if (categoria !== 'todas' && p.categoria !== categoria) return false;
      if (palabras.length === 0) return true;
      const pajar = Tienda.util.normalizarTexto(
        [p.nombre, p.descripcion, p.materiales, p.etiquetas.join(' '), p.categoria].join(' ')
      );
      return palabras.every((palabra) => pajar.includes(palabra));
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
    nombreDisponibilidad,
  };
})(window.Tienda = window.Tienda || {});
