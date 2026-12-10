# Arquitectura técnica

Nota para quien mantenga el código. La dueña de la tienda no necesita leer esto: su guía es `LEEME.md`.

## Decisiones (ADR resumido)

| # | Decisión | Alternativas descartadas | Por qué |
|---|---|---|---|
| 1 | **Sitio estático sin build** (HTML + CSS + JS clásico) | React/Vite, Astro, WordPress | Se exporta copiando la carpeta; abre con doble clic; no hay `npm install` ni dependencias que se rompan en otro PC. La complejidad del dominio (catálogo + carrito + mensaje) no justifica un framework. |
| 2 | **Datos en `datos/*.js`** que asignan `window.TIENDA_*` | `productos.json` + `fetch` | `fetch` falla en `file://` por CORS; un `.js` clásico carga igual desde disco y desde hosting. La sintaxis es idéntica a JSON para quien edita. |
| 3 | **Pedidos por WhatsApp** (`wa.me/<num>?text=`) | Formulario + backend, pasarela de pagos | Cero infraestructura, cero mantenimiento, y es el canal que la vendedora ya usa. El módulo `pedido.js` es el único punto de contacto: reemplazarlo por un `POST` a un servidor no toca el resto. |
| 4 | **Espacio de nombres `Tienda.*` con IIFE** por archivo | ES modules, bundler | ES modules también fallan en `file://` (CORS). Las IIFE dan encapsulación y dependencias explícitas sin herramientas. |
| 5 | **Estado inmutable + suscriptores** (`estado.js`) | Manipular el DOM directamente desde cada evento | Un solo origen de verdad; las vistas repintan por comparación de referencias; el carrito se persiste con un suscriptor. |
| 6 | **`<dialog>` nativo** para detalle y carrito | Div + overlay a mano | Foco atrapado, Esc y `::backdrop` gratis; accesible por defecto. |
| 7 | **Rutas por hash `#p/<id>`** | Sin rutas | Enlace compartible por pieza y el botón "atrás" del celular cierra el detalle. Sin servidor no hay otra forma de deep-link. |
| 8 | **Metadatos OG sincronizados por script** | Solo JS en vivo | Los rastreadores de WhatsApp/Facebook no ejecutan JS: `sincronizar-metadatos.mjs` escribe `<title>`/`og:*` en el HTML a partir de `config.js`. |

## Capas

```
datos/          config.js, productos.js         ← entrada editable (sin lógica)
js/nucleo/      util, formato, catalogo,         ← dominio puro: sin DOM, sin storage, testeable en Node
                carrito, pedido
js/infra/       almacen (localStorage),          ← efectos: persistencia, estado observable, hash
                estado, rutas
js/ui/          dialogos, aviso, secciones,      ← DOM: pintan a partir del estado y despachan cambios
                catalogo-ui, producto-ui, carrito-ui
js/app.js       composición: crea el estado y conecta módulos
```

Regla: **`nucleo/` no importa nada de `infra/` ni `ui/`**. Es lo que permite que `pruebas/pruebas.mjs` lo cargue en un `vm` de Node con un `window` falso.

## Flujo de un pedido

1. `catalogo-ui` pinta tarjetas `<a href="#p/id">` → `rutas` detecta el hash → `producto-ui.abrir(id)`.
2. `producto-ui` valida opciones y llama `carrito.agregar()` → `estado.actualizar({ carrito })`.
3. Suscriptores: `app.js` guarda en `almacen`; `carrito-ui` repinta lista, total y **recalcula el `href`** del enlace de envío con `pedido.construirMensajePedido()` + `pedido.enlaceWhatsApp()`.
4. El envío es un `<a target="_blank">` nativo (no `window.open`) para que ningún navegador móvil lo bloquee.

## Seguridad

- Todo el contenido se inserta con `textContent`/`createElement`; nunca `innerHTML` con datos (el único `innerHTML` es un texto fijo en `app.js`).
- El mensaje de WhatsApp pasa por `encodeURIComponent`; el número se reduce a dígitos.
- Sin secretos: la página es pública y el número de WhatsApp es, por diseño, público.
- `localStorage` envuelto en `try/catch`: en incógnito o con almacenamiento bloqueado, la página sigue funcionando.

## Verificación

- `node --test pruebas/pruebas.mjs` — 23 pruebas de dominio (carrito, catálogo, pedido, formato, util).
- `node herramientas/generar-ayuda.mjs` — regenera `AYUDA.html` a partir de los tres `.md` (ejecutar tras editar las guías).
- `node herramientas/validar.mjs` — valida datos: sintaxis con línea, ids únicos, categorías, precios, fotos existentes (con distinción de mayúsculas), tamaño de fotos, número de WhatsApp.
- Prueba funcional manual documentada: abrir pieza → elegir opciones → agregar → carrito → enlace `wa.me` con el mensaje esperado (verificada en Chrome headless durante la construcción).

## Cómo extender

- **Nuevo campo de producto** (p. ej. `peso`): añadirlo en `catalogo.normalizarProducto`, pintarlo en `producto-ui.pintarDetalles`, documentarlo en la cabecera de `productos.js` y validarlo en `validar.mjs`.
- **Backend de pedidos**: implementar en `pedido.js` una función que haga `fetch` al servidor y cambiar en `carrito-ui` el enlace por un botón que la llame. Nada más cambia.
- **Varias monedas / idiomas**: `formato.js` ya usa `Intl`; los textos fijos de la UI están en `index.html` y en `secciones.js` (valores por defecto).
- **Nuevo tema visual**: los cinco colores base viven en `config.js`; el resto se deriva con `color-mix()` en `css/variables.css`.

## Compatibilidad

Usa `<dialog>`, `color-mix()`, `dvh`, `replaceChildren`, `??`: navegadores de 2023 en adelante (Chrome/Edge 111+, Safari 16.4+, Firefox 113+). Cubre prácticamente todos los celulares en uso.
