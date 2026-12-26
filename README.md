# Tienda de crochet

Catálogo web de piezas tejidas a mano con carrito y pedidos por WhatsApp.
Sitio **estático sin build**: HTML + CSS + JavaScript, funciona abriendo `index.html`
con doble clic (`file://`) o desde cualquier hosting estático (Netlify, GitHub Pages).

> ¿Eres la dueña de la tienda? Tu guía es [docs/LEEME.md](docs/LEEME.md) (o abre `AYUDA.html`).

## Características

- Catálogo por categorías, detalle de producto con opciones (talla, color…) y enlace compartible por pieza (`#p/<id>`).
- Carrito persistente en `localStorage` y envío del pedido como mensaje de WhatsApp (`wa.me`).
- Toda la personalización (nombre, WhatsApp, redes, moneda, colores, textos) en `datos/config.js`.
- Accesible (`<dialog>` nativo, foco gestionado), responsive y instalable (web manifest).
- Sin dependencias de npm: Node.js solo se usa para pruebas y utilidades.

## Estructura

```
datos/          config.js, productos.js         entrada editable (sin lógica)
js/nucleo/      dominio puro: catálogo, carrito, pedido, formato, util (sin DOM, testeable en Node)
js/infra/       efectos: almacenamiento, estado observable, rutas por hash
js/ui/          vistas: pintan a partir del estado y despachan cambios
js/app.js       composición
css/            variables, base, componentes, secciones
herramientas/   validar datos, sincronizar metadatos OG, generar AYUDA.html, respaldo
pruebas/        pruebas de dominio con node:test
docs/           arquitectura y guías para la dueña de la tienda
*.cmd           atajos de doble clic para Windows
```

Las decisiones de diseño (por qué no hay framework, por qué IIFE y no ES modules, etc.)
están en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Desarrollo

Requisitos: Node.js 18 o superior (solo para pruebas y herramientas).

```bash
npm test            # pruebas de dominio (node:test)
npm run validar     # valida datos/config.js y datos/productos.js
npm run metadatos   # copia título, descripción y og:* de config.js a index.html y al manifest
npm run ayuda       # regenera AYUDA.html a partir de las guías .md
npm run check       # pruebas + validación (lo mismo que ejecuta la CI)
```

Para ver la página basta abrir `index.html`. Los scripts `.cmd` son atajos de doble clic para Windows.

## Publicación

Ver [docs/GUIA-PUBLICAR.md](docs/GUIA-PUBLICAR.md): Netlify (arrastrando la carpeta) o GitHub Pages desde `main`.
Vista previa con datos de ejemplo: <https://joseluisduenasmaldonado-beep.github.io/tienda-crochet/>.

## Seguridad

Sitio estático sin servidor ni datos de clientes. Medidas, qué no publicar y protocolo de incidentes en
[SECURITY.md](SECURITY.md). `npm run validar` también frena fotos que guardan la ubicación GPS.

## Autor

Desarrollado por Jose DM como proyecto del programa ADSO, con apoyo de herramientas de IA.

## Licencia

[MIT](LICENSE)
