/**
 * Utilidades compartidas (sin dependencias del DOM salvo los helpers marcados).
 * Todos los módulos cuelgan del espacio de nombres global `Tienda` para
 * funcionar sin empaquetador y abriendo index.html con doble clic.
 */
(function (Tienda) {
  'use strict';

  const RUTA_SIN_FOTO = 'imagenes/sin-foto.svg';

  /** Escapa texto para insertarlo en HTML sin riesgo de inyección. */
  function escaparHtml(valor) {
    return String(valor ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** Minúsculas, sin tildes ni espacios sobrantes: para comparar y buscar. */
  function normalizarTexto(texto) {
    return String(texto ?? '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim();
  }

  /** Convierte un texto en una clase CSS segura: "A pedido" → "a-pedido". */
  function aClase(texto) {
    return normalizarTexto(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  /**
   * Resuelve la ruta de una imagen del catálogo.
   * Acepta nombres de archivo (van a imagenes/productos/), rutas absolutas o URLs.
   */
  function rutaImagen(nombre, carpeta) {
    const limpio = String(nombre ?? '').trim();
    if (!limpio) return RUTA_SIN_FOTO;
    if (/^(https?:)?\/\//i.test(limpio) || limpio.startsWith('data:')) return limpio;
    if (limpio.startsWith('imagenes/')) return limpio;
    return 'imagenes/' + (carpeta ? carpeta + '/' : '') + limpio;
  }

  /* ----- Helpers de DOM (solo se usan desde la capa UI) ----- */

  /** Busca un elemento obligatorio; falla pronto y con mensaje claro si no existe. */
  function seleccionar(selector, raiz) {
    const elemento = (raiz || document).querySelector(selector);
    if (!elemento) throw new Error('No se encontró el elemento ' + selector + ' en index.html');
    return elemento;
  }

  /** Crea un elemento con texto y clase opcionales. */
  function crear(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    if (texto !== undefined && texto !== null) elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
  }

  /** Si la imagen no carga, muestra el marcador "sin foto" en vez del ícono roto. */
  function imagenConRespaldo(imagen) {
    imagen.addEventListener('error', function alFallar() {
      if (imagen.dataset.respaldo === '1') return;
      imagen.dataset.respaldo = '1';
      imagen.src = RUTA_SIN_FOTO;
    });
    return imagen;
  }

  /** Pinta párrafos a partir de un texto o de una lista de textos. */
  function pintarParrafos(contenedor, texto) {
    const lista = Array.isArray(texto) ? texto : [texto];
    contenedor.replaceChildren(
      ...lista.filter((t) => t !== undefined && t !== null && String(t).trim() !== '').map((t) => crear('p', String(t)))
    );
  }

  Tienda.util = {
    RUTA_SIN_FOTO,
    escaparHtml,
    normalizarTexto,
    aClase,
    rutaImagen,
    seleccionar,
    crear,
    imagenConRespaldo,
    pintarParrafos,
  };
})(window.Tienda = window.Tienda || {});
