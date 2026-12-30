# Publicar la tienda en internet (gratis, ~10 minutos)

Usaremos **Netlify**: es gratis para páginas como esta, no necesita tarjeta de crédito
y publicar es arrastrar la carpeta. Te queda una dirección tipo `https://hebra-crochet.netlify.app`
que puedes poner en tu Instagram y compartir por WhatsApp.

> Los nombres de los botones pueden variar un poco si Netlify cambia su diseño, pero el orden es este.

---

## Paso 1 — Deja lista la carpeta

1. Pon tus datos reales en `datos/config.js` (sobre todo `demostracion → activa: false` y `whatsapp → numero`) y tus piezas en `datos/productos.js`.
2. Borra los productos de ejemplo y los dibujos `.svg` de `imagenes/productos/`.
3. Haz doble clic en **`PREPARAR-PUBLICACION.cmd`**.
   ✔ Debe terminar con `Listo. Ahora sube la carpeta completa`. Si marca errores, corrígelos y repite.

## Paso 2 — Crea tu cuenta en Netlify (solo la primera vez)

1. Entra a <https://app.netlify.com/signup>.
2. Elige **Sign up with Email** (o con Google si prefieres). Usa el correo de la tienda.
3. Confirma el correo que te llega y entra a <https://app.netlify.com>.
4. Si te pregunta datos del equipo o proyecto, puedes poner el nombre de la tienda y "Personal / Hobby".

## Paso 3 — Sube la carpeta

1. Entra a <https://app.netlify.com/drop>.
2. Abre el Explorador de Windows en la carpeta donde guardas la tienda (por ejemplo, `Documentos`).
3. **Arrastra la carpeta `tienda-crochet` completa** y suéltala sobre el recuadro que dice
   *"Drag and drop your project output folder here"*.
4. Espera unos segundos. ✔ Aparece un mensaje de éxito y una dirección rara del tipo
   `https://nombre-aleatorio-123abc.netlify.app`. Ábrela: es tu tienda, ya en internet.

## Paso 4 — Ponle un nombre bonito a la dirección

1. En la página de tu sitio en Netlify, en el menú de la izquierda entra a **Site configuration**
   (o *Site settings*).
2. En **Site details** (*General*), pulsa **Change site name**.
3. Escribe el nombre que quieras, en minúsculas y sin espacios, por ejemplo `hebra-crochet`.
4. Pulsa **Save**. ✔ Tu dirección ahora es `https://hebra-crochet.netlify.app`.
   (Si dice que el nombre ya existe, prueba otro: `hebra-tejidos`, `hebra-co`…)

## Paso 5 — Que al compartir el enlace salga con foto

1. Guarda una foto bonita de tus piezas como `imagenes/portada.jpg` (horizontal, 1200 × 630 recomendado; en <https://squoosh.app> puedes redimensionar).
2. Abre `datos/config.js`, busca `publicacion` y cambia la dirección de muestra por la tuya:
   `url: "https://hebra-crochet.netlify.app",`
3. Haz doble clic en **`PREPARAR-PUBLICACION.cmd`**. ✔ Dice `Actualizado: index.html…`.
4. Vuelve a subir la carpeta (Paso 6).
5. Compruébalo: envíate el enlace por WhatsApp a ti misma. Debe verse el nombre, la descripción y la foto.
   (WhatsApp guarda la vista previa un tiempo; si no cambia de inmediato, prueba en un chat distinto.)

## Paso 6 — Cada vez que cambies algo (productos, fotos, precios)

1. Edita los archivos en tu computador y verifica con **`VALIDAR.cmd`**.
2. Entra a <https://app.netlify.com>, abre tu sitio y pulsa la pestaña **Deploys** (arriba).
3. Baja hasta el recuadro que dice *"Need to update your site? Drag and drop your site output folder here"*.
4. Arrastra otra vez la carpeta `tienda-crochet` completa.
5. Espera hasta que el primer renglón de la lista diga **Published** (verde). ✔ Los cambios ya están en internet.
   Si en el celular sigues viendo lo anterior, recarga la página o ciérrala y ábrela de nuevo.

## Paso 7 — Ponla en tus redes

- **Instagram:** *Editar perfil* → *Enlaces* → *Agregar enlace externo* → pega tu dirección.
- **WhatsApp Business:** *Ajustes* → *Herramientas para la empresa* → *Perfil de empresa* → *Sitio web*.
- **Historias:** comparte el enlace de una pieza concreta: `https://hebra-crochet.netlify.app/#p/bolso-margarita`
  (el final es el `id` del producto en `productos.js`).

---

## ¿Y si quiero mi propio dominio (mitienda.com)?

Se puede: compras el dominio (unos 40–60 mil pesos al año en sitios como Namecheap, GoDaddy o Hostinger; para `.com.co`, en cualquier registrador colombiano)
y en Netlify entras a **Domain management → Add a domain** y sigues las instrucciones para apuntarlo.
Netlify pone el candado (HTTPS) solo. Cuando llegues a este punto, pídeme la guía paso a paso con el registrador que elijas.

## Alternativa: GitHub Pages (si la tienda ya está en GitHub)

La tienda tiene un repositorio en GitHub y GitHub Pages la publica gratis directamente desde él:
cada cambio que se sube al repositorio se publica solo, sin arrastrar carpetas.

**Activarlo (solo la primera vez):**

1. Entra al repositorio en GitHub y abre **Settings** (Configuración) → **Pages**, en el menú de la izquierda.
2. En **Build and deployment → Source** elige **Deploy from a branch**.
3. En **Branch** elige `main` y la carpeta `/ (root)`. Pulsa **Save**.
4. Espera uno o dos minutos y recarga. ✔ Arriba aparece *"Your site is live at…"* con una dirección del tipo
   `https://<usuario>.github.io/tienda-crochet/`. Ábrela: es tu tienda.

**Cada vez que cambies algo:**

1. Edita y verifica con **`VALIDAR.cmd`**, igual que siempre.
2. Sube los archivos cambiados al repositorio. Si no usas Git, en GitHub entra a la carpeta (`datos` o
   `imagenes/productos`), pulsa **Add file → Upload files**, arrastra los archivos y pulsa **Commit changes**.
3. En la pestaña **Actions** del repositorio aparece *pages build and deployment*: cuando quede en verde ✔,
   los cambios ya están en internet (suele tardar 1 o 2 minutos).

**Para la foto al compartir (Paso 5):** escribe en `publicacion → url` la dirección completa de GitHub Pages,
con la barra final, por ejemplo `url: "https://<usuario>.github.io/tienda-crochet/",`, y sigue el Paso 5.

> Ojo: el repositorio es **público**: cualquiera puede ver los archivos de la tienda (no pongas ahí nada privado).
> Tu número de WhatsApp ya es público en la página de todos modos.

## ¿Y otro hosting?

La carpeta es una página estática normal: sirve también en Vercel, Cloudflare Pages o cualquier hosting con FTP
(sube el contenido de la carpeta a `public_html`). Si eliges uno de estos, dime cuál y te doy los pasos exactos.
