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
| 7 | **Rutas por hash `#p/<id>`** | Sin rutas | Enlace compartible por pieza y el botón "atrás" del celular cierra el detalle; `#pedido` hace lo mismo con el carrito. Sin servidor no hay otra forma de deep-link. |
| 8 | **Metadatos OG sincronizados por script** | Solo JS en vivo | Los rastreadores de WhatsApp/Facebook no ejecutan JS: `sincronizar-metadatos.mjs` escribe `<title>`/`og:*` en el HTML a partir de `config.js`. |
| 9 | **Modo demostración en `config.js`** | Una copia aparte para mostrar | La muestra y la tienda real son el mismo código. `ui/whatsapp.js` es el único que decide si un botón abre `wa.me` o muestra el mensaje en pantalla. |
| 10 | **Ilustraciones generadas** (`herramientas/ilustraciones.mjs`) | Fotos de internet, dibujos sueltos | Son propias, pesan de 3 a 15 KB y un color nuevo es una línea. Una prueba comprueba que los archivos coinciden con el generador. |
| 11 | **El nombre de la tienda como patrón de crochet filet** (`nucleo/tejido.js`) | Una imagen de portada fija | Sale de `negocio.nombre`: cada tienda tiene su portada sin diseñar nada. El patrón es lógica pura y se prueba en Node; `ui/tejido-ui.js` solo lo dibuja. |

## Capas

```
datos/          config.js, productos.js         ← entrada editable (sin lógica)
js/nucleo/      util, formato, catalogo,         ← dominio puro: sin DOM, sin storage, testeable en Node
                carrito, pedido, tejido
js/infra/       almacen (localStorage),          ← efectos: persistencia, estado observable, hash
                estado, rutas
js/ui/          dialogos, aviso, cabecera, whatsapp,      ← DOM: pintan a partir del estado y despachan cambios
                tejido-ui, secciones, catalogo-ui,
                producto-ui, carrito-ui
js/app.js       composición: crea el estado y conecta módulos
```

Regla: **`nucleo/` no importa nada de `infra/` ni `ui/`**. Es lo que permite que `pruebas/pruebas.mjs` lo cargue en un `vm` de Node con un `window` falso.

## Flujo de un pedido

1. `catalogo-ui` pinta tarjetas `<a href="#p/id">` → `rutas` detecta el hash → `producto-ui.abrir(id)`.
2. `producto-ui` valida opciones y llama `carrito.agregar()` → `estado.actualizar({ carrito })`.
3. Suscriptores: `app.js` guarda en `almacen`; `carrito-ui` repinta lista, total y **actualiza el enlace de envío** con `pedido.construirMensajePedido()` + `whatsapp.conectar()`.
4. El envío es un `<a target="_blank">` nativo (no `window.open`) para que ningún navegador móvil lo bloquee. En modo demostración, el mismo botón abre un diálogo con el mensaje.

## Decisiones de uso

- **Deshacer en vez de preguntar**: "Quitar" y "Vaciar" actúan de inmediato y ofrecen volver atrás (`carrito.restaurar` conserva lo que cambió mientras tanto).
- **Los avisos van dentro del diálogo abierto**: un `<dialog>` modal tapa y desactiva todo lo que queda fuera (`aviso.js` + `dialogos.superior()`).
- **El error va junto a la opción que falta**, se anuncia con `role="alert"` y recibe el foco.
- **Búsqueda tolerante**: sin tildes, plural ni género, e incluye colores, tallas, categoría y `palabrasClave`.
- **Contraste**: los valores por defecto cumplen 4,5:1 en textos y 3:1 en bordes de campos.

## Seguridad

- Todo el contenido se inserta con `textContent`/`createElement`; nunca `innerHTML`.
- El mensaje de WhatsApp pasa por `encodeURIComponent`; el número se reduce a dígitos.
- Sin secretos: la página es pública y el número de WhatsApp es, por diseño, público.
- `localStorage` envuelto en `try/catch`: en incógnito o con almacenamiento bloqueado, la página sigue funcionando.

## Verificación

- `node --test pruebas/pruebas.mjs` — 46 pruebas (dominio, búsqueda, precios por opción, deshacer, nombre tejido, ilustraciones y ubicación en fotos).
- `node herramientas/generar-ayuda.mjs` — regenera `AYUDA.html` a partir de las tres guías de `docs/` (ejecutar tras editar las guías).
- `node herramientas/validar.mjs` — valida datos: sintaxis con línea, ids únicos, categorías, precios, fotos existentes (con distinción de mayúsculas), tamaño de fotos, número de WhatsApp.
- Prueba funcional manual documentada: abrir pieza → elegir opciones → agregar → carrito → enlace `wa.me` con el mensaje esperado (verificada en Chrome headless durante la construcción).

## Cómo extender

- **Nuevo campo de producto** (p. ej. `peso`): añadirlo en `catalogo.normalizarProducto`, pintarlo en `producto-ui.pintarDetalles`, documentarlo en la cabecera de `productos.js` y validarlo en `validar.mjs`.
- **Backend de pedidos**: `pedido.js` arma el contenido y `ui/whatsapp.js` lo entrega; un envío por `fetch` reemplaza a ese segundo módulo.
- **Ilustración nueva**: agregar el color a la lista de su pieza en `dibujar()` y ejecutar `npm run ilustraciones`.
- **Tienda de un cliente**: al reemplazar las piezas de muestra, borrar también `ilustraciones.mjs` y su prueba.
- **Varias monedas / idiomas**: `formato.js` ya usa `Intl`; los textos fijos de la UI están en `index.html` y en `secciones.js` (valores por defecto).
- **Nuevo tema visual**: los cinco colores base viven en `config.js`; el resto se deriva con `color-mix()` en `css/variables.css`.

## Compatibilidad

Usa `<dialog>`, `color-mix()`, `dvh`, `replaceChildren`, `??`: navegadores de 2023 en adelante (Chrome/Edge 111+, Safari 16.4+, Firefox 113+). Cubre prácticamente todos los celulares en uso.
