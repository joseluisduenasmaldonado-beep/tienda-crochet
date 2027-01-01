/**
 * Pinta las partes "estáticas" de la página a partir de datos/config.js:
 * título y metadatos, colores, portada, cómo pedir, sobre mí, envíos,
 * pagos, preguntas frecuentes, pie, enlaces de WhatsApp y aviso de demostración.
 */
(function (Tienda) {
  'use strict';

  function iniciar(dependencias) {
    const config = dependencias.config;
    const util = Tienda.util;
    const whatsapp = dependencias.whatsapp;
    const negocio = config.negocio || {};
    const nombre = String(negocio.nombre || 'Mi tienda').trim();

    pintarMetadatos(nombre, negocio, config);
    aplicarColores(config.colores);
    pintarTextosDeMarca(nombre, negocio);
    pintarPortada(config.portada || {}, negocio, nombre);
    pintarEnlacesWhatsApp(config);
    pintarComoPedir(config.comoPedir);
    pintarSobreMi(config.sobreMi || {});
    pintarEnviosYPagos(config.envios || {}, config.pagos);
    pintarPreguntas(config.preguntas);
    pintarRedes(config.redes || {});
    pintarDesarrollo(config.desarrollo || {});
    document.getElementById('demostracion').hidden = !whatsapp.esDemostracion;
    document.getElementById('pie-anio').textContent = String(new Date().getFullYear());

    /* ---------- funciones internas ---------- */

    function fijarMeta(selector, contenido) {
      const meta = document.querySelector(selector);
      if (meta) meta.setAttribute('content', contenido);
    }

    function pintarMetadatos(nombreNegocio, datosNegocio, cfg) {
      const eslogan = String(datosNegocio.eslogan || '').trim();
      const descripcion = String(datosNegocio.descripcion || eslogan || '').trim();
      document.title = eslogan ? nombreNegocio + ' · ' + eslogan : nombreNegocio;
      fijarMeta('meta[name="description"]', descripcion);
      fijarMeta('meta[property="og:title"]', document.title);
      fijarMeta('meta[property="og:description"]', descripcion);
      if (cfg.colores && cfg.colores.primario) fijarMeta('meta[name="theme-color"]', cfg.colores.primario);
    }

    function aplicarColores(colores) {
      if (!colores || typeof colores !== 'object') return;
      const raiz = document.documentElement;
      ['primario', 'secundario', 'acento', 'fondo', 'texto', 'portada'].forEach((clave) => {
        const valor = String(colores[clave] || '').trim();
        if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(valor)) raiz.style.setProperty('--color-' + clave, valor);
      });
    }

    function pintarTextosDeMarca(nombreNegocio, datosNegocio) {
      document.querySelectorAll('[data-negocio-nombre]').forEach((el) => { el.textContent = nombreNegocio; });
      document.querySelectorAll('[data-negocio-eslogan]').forEach((el) => { el.textContent = String(datosNegocio.eslogan || ''); });
      document.querySelectorAll('[data-negocio-ciudad]').forEach((el) => { el.textContent = String(datosNegocio.ciudad || ''); });
    }

    function pintarPortada(portada, datosNegocio, nombreNegocio) {
      const titulo = document.querySelector('[data-portada-titulo]');
      const subtitulo = document.querySelector('[data-portada-subtitulo]');
      const boton = document.querySelector('[data-portada-boton]');
      if (titulo && portada.titulo) titulo.textContent = String(portada.titulo);
      if (subtitulo) subtitulo.textContent = String(portada.subtitulo || datosNegocio.eslogan || '');
      if (boton && portada.botonTexto) boton.textContent = String(portada.botonTexto);

      // Con foto, la portada muestra la foto; sin foto (o si no carga), el nombre tejido.
      const tejido = document.getElementById('portada-tejido');
      const imagen = document.getElementById('portada-imagen');
      const archivo = String(portada.imagen || '').trim();
      const tejerNombre = () => {
        imagen.hidden = true;
        tejido.replaceChildren(Tienda.tejidoUi.dibujar(Tienda.tejido.tejer(nombreNegocio)));
      };
      if (!archivo) { tejerNombre(); return; }
      imagen.addEventListener('error', () => { tejerNombre(); console.warn('No se encontró la foto de portada: imagenes/' + archivo); });
      imagen.src = util.rutaImagen(archivo);
      imagen.hidden = false;
    }

    function pintarEnlacesWhatsApp(cfg) {
      const mensaje = Tienda.pedido.construirMensajeSaludo(cfg);
      ['enlace-whatsapp-portada', 'whatsapp-flotante', 'pie-whatsapp'].forEach((id) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.hidden = !whatsapp.disponible;
        whatsapp.conectar(el, mensaje);
      });
      if (!whatsapp.disponible) console.warn('El número de WhatsApp de datos/config.js no es válido; los botones de WhatsApp quedan ocultos.');
    }

    function pintarComoPedir(pasos) {
      const lista = document.getElementById('pasos-pedido');
      const porDefecto = [
        { titulo: 'Elige tus piezas', texto: 'Explora el catálogo y agrega lo que te guste a tu pedido.' },
        { titulo: 'Envía el pedido por WhatsApp', texto: 'Se abre WhatsApp con tu lista ya escrita. Solo tienes que enviarla.' },
        { titulo: 'Confirmamos y tejemos', texto: 'Te confirmo disponibilidad, tiempo de elaboración y costo de envío.' },
      ];
      const datos = Array.isArray(pasos) && pasos.length ? pasos : porDefecto;
      lista.replaceChildren(...datos.map((paso) => {
        const li = util.crear('li', null, 'paso');
        li.appendChild(util.crear('h3', String(paso.titulo || '')));
        li.appendChild(util.crear('p', String(paso.texto || '')));
        return li;
      }));
    }

    function pintarSobreMi(sobreMi) {
      const seccion = document.getElementById('sobre-mi');
      const titulo = document.getElementById('sobre-mi-titulo');
      const parrafos = document.getElementById('sobre-mi-parrafos');
      const figura = document.getElementById('sobre-mi-figura');
      const imagen = document.getElementById('sobre-mi-imagen');
      const tieneTexto = sobreMi.parrafos && (Array.isArray(sobreMi.parrafos) ? sobreMi.parrafos.length : String(sobreMi.parrafos).trim());
      if (!tieneTexto) { seccion.hidden = true; return; }
      titulo.textContent = String(sobreMi.titulo || 'Sobre mí');
      util.pintarParrafos(parrafos, sobreMi.parrafos);
      const archivo = String(sobreMi.imagen || '').trim();
      if (archivo) {
        imagen.addEventListener('load', () => { figura.hidden = false; });
        imagen.addEventListener('error', () => { figura.hidden = true; console.warn('No se encontró la foto de "sobre mí": imagenes/' + archivo); });
        imagen.alt = String(sobreMi.titulo || 'Foto');
        imagen.src = util.rutaImagen(archivo);
      }
    }

    function pintarEnviosYPagos(envios, pagos) {
      const seccion = document.getElementById('envios');
      const textoEnvios = document.getElementById('envios-texto');
      const listaPagos = document.getElementById('pagos-lista');
      const hayEnvios = envios.texto && (Array.isArray(envios.texto) ? envios.texto.length : String(envios.texto).trim());
      const hayPagos = Array.isArray(pagos) && pagos.length;
      if (!hayEnvios && !hayPagos) { seccion.hidden = true; return; }
      util.pintarParrafos(textoEnvios, hayEnvios ? envios.texto : 'El costo de envío se confirma por WhatsApp.');
      listaPagos.replaceChildren(...(hayPagos ? pagos : ['Se acuerda por WhatsApp']).map((p) => util.crear('li', String(p))));
    }

    function pintarPreguntas(preguntas) {
      const seccion = document.getElementById('preguntas');
      const lista = document.getElementById('preguntas-lista');
      const datos = Array.isArray(preguntas) ? preguntas.filter((p) => p && p.pregunta && p.respuesta) : [];
      if (!datos.length) { seccion.hidden = true; return; }
      lista.replaceChildren(...datos.map((p) => {
        const details = util.crear('details', null, 'pregunta');
        details.appendChild(util.crear('summary', String(p.pregunta)));
        details.appendChild(util.crear('p', String(p.respuesta), 'pregunta__respuesta'));
        return details;
      }));
    }

    /** Crédito de quien hizo la página: "Desarrollado por ..." en el pie. */
    function pintarDesarrollo(desarrollo) {
      const credito = document.getElementById('pie-desarrollo');
      const autor = String(desarrollo.nombre || '').trim();
      credito.hidden = !autor;
      if (!autor) return;
      const conEnlace = /^https:\/\//i.test(String(desarrollo.enlace || ''));
      const firma = util.crear(conEnlace ? 'a' : 'span', autor);
      if (conEnlace) {
        firma.href = desarrollo.enlace;
        firma.target = '_blank';
        firma.rel = 'noopener';
      }
      credito.replaceChildren('Desarrollado por ', firma);
    }

    function pintarRedes(redes) {
      [['instagram', 'pie-instagram'], ['facebook', 'pie-facebook'], ['tiktok', 'pie-tiktok']].forEach(([clave, id]) => {
        const el = document.getElementById(id);
        const url = String(redes[clave] || '').trim();
        if (!el) return;
        if (/^https?:\/\//i.test(url)) {
          el.href = url;
          el.hidden = false;
        } else {
          el.hidden = true;
        }
      });
    }
  }

  Tienda.secciones = { iniciar };
})(window.Tienda = window.Tienda || {});
