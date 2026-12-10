# Tienda de crochet — guía para Claude Code

Catálogo web estático (HTML + CSS + JS clásico, **sin build y sin dependencias npm**) con carrito y
pedidos por WhatsApp. Se abre con doble clic (`file://`) o desde un hosting estático. Idioma: **español**.

Las decisiones de diseño están en `ARQUITECTURA.md`: léelo antes de cambiar la estructura.

## Comandos

```bash
npm test            # pruebas de dominio (node:test, 23 pruebas)
npm run validar     # valida datos/config.js y datos/productos.js
npm run check       # pruebas + validación (lo mismo que la CI)
npm run metadatos   # sincroniza title/og:* de config.js a index.html y al manifest
npm run ayuda       # regenera AYUDA.html a partir de los .md (después de editar las guías)
```

## Reglas que no se rompen

- **Nada de ES modules, fetch de JSON, frameworks ni bundlers**: fallan en `file://`. Cada archivo es una IIFE que cuelga de `window.Tienda.*`. Los datos son `.js` que asignan `window.TIENDA_*`.
- **`js/nucleo/` no depende del DOM ni de `infra/` o `ui/`**: así se prueba en Node. Ahí va la lógica nueva.
- No usar `innerHTML` con datos: solo `textContent` y `createElement`.
- La dueña de la tienda (no programadora) solo edita `datos/config.js` y `datos/productos.js`, siguiendo `LEEME.md`. Cualquier campo nuevo se documenta en la cabecera de esos archivos, se valida en `herramientas/validar.mjs` y se explica en `LEEME.md`, y luego se ejecuta `npm run ayuda`.
- Mantener los `.cmd` con CRLF (ya está configurado en `.gitattributes`).

## Estado actual (diciembre 2026)

Hecho: README técnico, licencia MIT, `package.json` con comandos y CI en GitHub Actions.

### Pendiente

1. **Subir a GitHub:** hay archivos en stage pero todavía ningún commit.
   - Requiere `gh auth login` (lo hace el usuario). GitHub CLI está en `C:\Program Files\GitHub CLI\gh.exe`.
   - Configurar en este repo el correo noreply de GitHub, no el global.
   - `gh repo create tienda-crochet --public --source=. --push`
2. Opcional: publicar con GitHub Pages como alternativa a Netlify y actualizar `GUIA-PUBLICAR.md`.
3. Antes de publicar en serio: reemplazar los productos de ejemplo y el WhatsApp de prueba (`573001234567`) en `datos/`.
