# Tienda de crochet

Catálogo web para un taller de tejido, con carrito y pedidos por WhatsApp.
Sitio **estático sin build**: HTML + CSS + JavaScript, funciona abriendo `index.html`
con doble clic (`file://`) o desde cualquier hosting estático (Netlify, GitHub Pages).

**[Ver la demostración](https://joseluisduenasmaldonado-beep.github.io/tienda-crochet/)** · «Hebra» es un negocio de ejemplo: los pedidos se muestran en pantalla y no se envían.

![Portada con el nombre de la tienda tejido en crochet filet](docs/capturas/portada.png)

![Catálogo con ocho piezas ilustradas](docs/capturas/catalogo.png)

| Cada color tiene su foto | Así llega el pedido |
|---|---|
| <img src="docs/capturas/pieza.png" width="300" alt="Detalle de una pieza en el celular"> | <img src="docs/capturas/pedido.png" width="300" alt="Mensaje de WhatsApp mostrado en pantalla"> |

> ¿Eres la dueña de la tienda? Tu guía es [docs/LEEME.md](docs/LEEME.md) (o abre `AYUDA.html`).

## Características

- Portada que teje el nombre de la tienda punto por punto a partir de `datos/config.js`: con otro nombre, otro tejido.
- Catálogo por categorías, detalle con opciones (talla, color…), foto propia para cada color y enlace compartible por pieza (`#p/<id>`).
- Carrito persistente en `localStorage` y envío del pedido como mensaje de WhatsApp (`wa.me`).
- Modo demostración: con `demostracion.activa` el mensaje se ve en pantalla; en una tienda real abre WhatsApp.
- Toda la personalización (nombre, WhatsApp, redes, moneda, colores, textos) en `datos/config.js`.
- Accesible (`<dialog>` nativo, foco gestionado), adaptable al celular e instalable (web manifest).
- Sin dependencias de npm: Node.js solo se usa para pruebas y utilidades.

## Estructura

```
datos/          config.js, productos.js         entrada editable (sin lógica)
js/nucleo/      dominio puro: catálogo, carrito, pedido, tejido, formato, util (sin DOM, testeable en Node)
js/infra/       efectos: almacenamiento, estado observable, rutas por hash
js/ui/          vistas: pintan a partir del estado y despachan cambios
js/app.js       composición
css/            variables, base, componentes, secciones
herramientas/   dibujar las ilustraciones, validar datos, sincronizar metadatos OG, generar AYUDA.html, respaldo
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
npm run ilustraciones   # vuelve a dibujar imagenes/*.svg (piezas, logo, taller)
npm run ayuda       # regenera AYUDA.html a partir de las guías .md
npm run check       # pruebas + validación (lo mismo que ejecuta la CI)
```

Para ver la página basta abrir `index.html`. Los scripts `.cmd` son atajos de doble clic para Windows.

## Publicación

Ver [docs/GUIA-PUBLICAR.md](docs/GUIA-PUBLICAR.md): Netlify (arrastrando la carpeta) o GitHub Pages desde `main`.
Para usarla en una tienda real: escribe `demostracion.activa: false`, el número de WhatsApp y los productos propios en `datos/`.

## Seguridad

Sitio estático sin servidor ni datos de clientes. Medidas, qué no publicar y protocolo de incidentes en
[SECURITY.md](SECURITY.md). `npm run validar` también frena fotos que guardan la ubicación GPS.

## Autor

Desarrollado por Jose DM (NEW TECH) como proyecto del programa ADSO, con apoyo de herramientas de IA.

## Licencia

Todos los derechos reservados. Puedes leer el código y ejecutarlo para evaluarlo; para usarlo en un
negocio hace falta autorización por escrito. Los detalles están en [LICENSE](LICENSE).
