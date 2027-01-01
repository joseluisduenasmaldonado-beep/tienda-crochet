# Tienda de crochet — guía de uso

Página web para mostrar tus piezas tejidas y recibir pedidos por WhatsApp.
Funciona en celulares y computadores, no necesita instalar nada para verla,
y se copia a otro computador arrastrando esta carpeta completa.

---

## 1. Ver la página en tu computador

1. Abre la carpeta `tienda-crochet`.
2. Haz doble clic en **`ABRIR.cmd`** (o en `index.html`).
3. Se abre tu navegador con la tienda. ✔ Si ves el catálogo con las piezas de ejemplo, todo está bien.

Para ver cómo se ve en celular sin publicarla:

1. Con la página abierta en Chrome o Edge, pulsa **F12**.
2. Pulsa **Ctrl + Shift + M** (o el ícono de celular/tableta arriba a la izquierda del panel que apareció).
3. Arriba elige un modelo, por ejemplo *iPhone 12 Pro* o *Samsung Galaxy S20*.

---

## 2. Qué archivos tocas y cuáles no

```
tienda-crochet/
├── AYUDA.html                 ← 📖 doble clic: todas las guías en una página cómoda de leer
├── ABRIR.cmd                  ← doble clic: abre la página
├── VALIDAR.cmd                ← doble clic: revisa que los datos estén bien escritos
├── PREPARAR-PUBLICACION.cmd   ← doble clic antes de subir la página a internet
├── RESPALDAR.cmd              ← doble clic: crea un .zip de respaldo con fecha
│
├── docs/
│   ├── LEEME.md               ← esta guía
│   ├── GUIA-PUBLICAR.md       ← cómo ponerla en internet, paso a paso
│   └── MANUAL-COMPUTADOR-DESTINO.md ← cómo instalarla en otro computador
│
├── datos/
│   ├── config.js              ← ✏️ TÚ EDITAS: nombre, WhatsApp, redes, textos, colores
│   └── productos.js           ← ✏️ TÚ EDITAS: el catálogo
│
├── imagenes/
│   ├── productos/             ← 📷 AQUÍ VAN las fotos de las piezas
│   ├── logo.svg               ← logo (puedes reemplazarlo por logo.png, ver abajo)
│   ├── taller.svg             ← dibujo de "Sobre mí" (puedes poner tu foto)
│   ├── portada.jpg            ← 📷 foto que sale al compartir el enlace (cámbiala por la tuya)
│   └── sin-foto.svg           ← marcador cuando una pieza no tiene foto
│
├── index.html, css/, js/      ← el código de la página: NO hace falta tocarlo
├── herramientas/, pruebas/    ← utilidades técnicas: NO hace falta tocarlas
└── manifest.webmanifest       ← se actualiza solo con PREPARAR-PUBLICACION.cmd
```

**Para editar `config.js` y `productos.js`** usa el Bloc de notas (clic derecho → *Abrir con* → *Bloc de notas*)
o, mejor, [Visual Studio Code](https://code.visualstudio.com) que te colorea el texto y avisa si algo quedó mal.

---

## 3. Poner tus datos (nombre, WhatsApp, redes, textos, colores)

1. Abre `datos/config.js`.
2. Cambia los textos que están entre comillas dobles. Cada línea tiene un comentario que explica qué es.
3. Lo más importante:
   - `demostracion → activa`: escribe `false`. Mientras diga `true`, la página avisa que es un ejemplo y **los pedidos no te llegan**.
   - `negocio → nombre`: el nombre de la tienda. También es el que sale tejido en la portada.
   - `whatsapp → numero`: **tu número con indicativo, sin +, sin espacios**. Colombia: `"57"` + tu celular, ej. `"573001234567"`.
   - `redes → instagram`: la dirección completa `https://www.instagram.com/tu_usuario`, o `""` si no tienes.
   - `colores`: si quieres otros colores, cambia los códigos `#rrggbb` (elige en <https://htmlcolorcodes.com>). `primario` debe ser oscuro y `portada`, claro.
4. Guarda con **Ctrl + S**.
5. Haz doble clic en **`VALIDAR.cmd`**. ✔ Debe decir `Todo en orden`. Si dice `ERROR`, te indica el archivo, la línea y qué revisar.
6. Abre la página (`ABRIR.cmd`) o recárgala con **F5** para ver los cambios.

---

## 4. Agregar una pieza al catálogo

### Paso A — la foto

1. Toma la foto **cuadrada** si puedes (en el celular, elige formato 1:1). Fondo claro y luz natural funcionan muy bien.
2. Redúcela para que cargue rápido: entra a <https://squoosh.app>, arrastra la foto, a la derecha en *Resize* pon ancho **1000**, en *Compress* deja *MozJPEG* con calidad **75**, y toca el botón de descarga (abajo a la derecha). Debe pesar menos de 300 KB.
3. Renómbrala **en minúsculas, sin espacios ni tildes**, con guiones: `bolso-margarita-1.jpg`, `bolso-margarita-2.jpg`…
4. Cópiala a la carpeta `imagenes/productos/`.

> ⚠️ En internet `Bolso.JPG` y `bolso.jpg` son archivos distintos. Escribe el nombre en `productos.js` **exactamente** como se llama el archivo. `VALIDAR.cmd` te avisa si no coincide.

> 🔒 **Tu ubicación:** el celular suele guardar dentro de cada foto el lugar exacto donde la tomaste, y en internet cualquiera podría verlo. Pasar la foto por Squoosh (paso 2) borra ese dato. Si copias una foto directo del celular, `VALIDAR.cmd` te avisa y te explica cómo quitarlo. Mejor aún: desactiva "Guardar ubicación" en los ajustes de la cámara.

### Paso B — los datos

1. Abre `datos/productos.js`.
2. Arriba del archivo hay una **plantilla para copiar**. Cópiala completa, desde `{` hasta `},`.
3. Pégala justo antes de la línea final `];` (o entre dos productos existentes).
4. Rellena los campos:

```js
  {
    id: "bolso-margarita",          // único, minúsculas, sin tildes ni espacios
    nombre: "Bolso Margarita",
    categoria: "accesorios",        // uno de los id de categorías de config.js
    precio: 95000,                  // número sin puntos; null si es "consultar precio"
    precioAntes: null,              // o un número mayor que precio para mostrar descuento
    descripcion: "Bolso de mano tejido en punto margarita con forro interior.",
    imagenes: ["bolso-margarita-1.jpg", "bolso-margarita-2.jpg"],
    opciones: [
      {
        nombre: "Color",
        valores: ["Beige", "Rosa palo", "Verde salvia"],
        fotos: { "Rosa palo": "bolso-rosa-palo.jpg" },   // opcional: foto al elegir ese color
        tonos: { "Beige": "#d9bf97", "Rosa palo": "#e09aa5" },   // opcional: círculo de color
      },
    ],
    disponibilidad: "disponible",   // "disponible" | "a-pedido" | "agotado"
    tiempoElaboracion: "",          // solo para piezas a pedido: "5 a 7 días"
    medidas: "28 × 22 cm",
    materiales: "Hilo de algodón 100 %",
    destacado: true,                // true = aparece en "Los favoritos"
    etiquetas: ["nuevo"],           // "nuevo", "oferta", "personalizable" o []
    palabrasClave: ["cartera"],     // opcional: otras palabras con que la buscarían
  },
```

5. Guarda (**Ctrl + S**) y haz doble clic en **`VALIDAR.cmd`**. ✔ `Todo en orden: N producto(s)`.
6. Recarga la página con **F5**.

**Para borrar una pieza:** borra su bloque completo, desde `{` hasta `},`.
**Para marcarla agotada:** cambia `disponibilidad: "agotado"` (se ve en gris y no se puede agregar al pedido).
**Piezas sin opciones** (sin colores ni tallas): deja `opciones: [],`.

**Extras de cada opción (todos opcionales).** Escribe cada valor igual que en `valores`:

| Campo | Para qué sirve | Ejemplo |
|---|---|---|
| `fotos` | La foto cambia al elegir el color. Los colores sin foto muestran la principal | `fotos: { "Rosa palo": "bolso-rosa-palo.jpg" }` |
| `tonos` | Círculo de color junto al nombre | `tonos: { "Beige": "#d9bf97" }` |
| `precios` | Valores que cuestan distinto. Los demás usan el `precio` de la pieza. Solo en una opción por pieza | `precios: { "Doble": 480000 }` |
| `guia` | Medidas de cada talla | `guia: ["S: pecho de 84 a 88 cm", "M: pecho de 92 a 96 cm"]` |

Cuando ya tengas tus piezas, **borra los 8 productos de ejemplo** y los dibujos `.svg` de `imagenes/productos/`.

---

## 5. Logo y foto de portada

- **Logo:** guarda tu logo como `imagenes/logo.png` (cuadrado, fondo transparente o del color de la marca, mínimo 200 × 200).
  Luego abre `index.html` con el Bloc de notas, busca `imagenes/logo.svg` y cámbialo por `imagenes/logo.png`. Para el ícono de la pestaña y del celular, haz lo mismo con `imagenes/icono.svg` → `imagenes/icono.png` (512 × 512).
- **Foto al compartir el enlace:** reemplaza la de muestra con una tuya, guardada como `imagenes/portada.jpg` (1200 × 630 recomendado). Es la que sale en WhatsApp/Instagram cuando alguien pega tu enlace.
- **Foto en la portada (opcional):** reemplaza al nombre tejido. En `config.js → portada → imagen` escribe `"portada.jpg"` (o cualquier foto que hayas copiado a `imagenes/`).
- **Tu foto en "Sobre mí" (opcional):** copia `sobre-mi.jpg` a `imagenes/` y escribe `"sobre-mi.jpg"` en `config.js → sobreMi → imagen`.

---

## 6. Cómo llega un pedido

1. El cliente toca una pieza, elige color/talla y cantidad, y pulsa **Agregar al pedido**.
2. Arriba a la derecha aparece el carrito con el número de piezas.
3. En el carrito escribe su nombre, ciudad y notas, y pulsa **Enviar pedido por WhatsApp**.
4. Se abre WhatsApp (la app en el celular, WhatsApp Web en el computador) con este mensaje ya escrito, dirigido a tu número:

```
¡Hola Hebra! 🧶 Quiero hacer este pedido:

1. Bolso Margarita (Color: Rosa palo) × 2 — $ 190.000
2. Gorro Nube (Talla: Adulto, Color: Vino) × 1 — $ 48.000

*Total productos:* $ 238.000
_(El costo de envío se confirma por este medio)_

*Mi nombre:* Ana Pérez
*Ciudad de envío:* Cali
*Notas:* Es para un regalo
```

5. Tú respondes por WhatsApp como siempre: confirmas envío, pago y tiempos.

El pedido se guarda en el navegador del cliente: si cierra la página y vuelve, sigue ahí.

---

## 7. Compartir el enlace de una pieza

Cada pieza tiene su propio enlace: `https://tu-sitio/#p/` + el `id` del producto.
Ejemplo: `https://hebra.netlify.app/#p/bolso-margarita`. Al abrirlo, la pieza aparece directamente. Sirve para historias de Instagram o para responder "¿cuánto vale el bolso?".

---

## 8. Publicar en internet

Sigue **`GUIA-PUBLICAR.md`**: son unos 10 minutos y es gratis.

---

## 9. Llevar la tienda a otro computador

1. Copia la carpeta **`tienda-crochet` completa** (USB, Drive, WhatsApp comprimida en .zip…).
2. En el otro computador, `ABRIR.cmd` funciona de inmediato: no hay que instalar nada.
3. Solo para `VALIDAR.cmd` y `PREPARAR-PUBLICACION.cmd` hace falta **Node.js**: descarga la versión *LTS* en <https://nodejs.org>, instálala con *Siguiente → Siguiente → Instalar* y listo. Los `.cmd` te avisan si falta.

---

## 10. Problemas frecuentes

| Qué ves | Causa probable | Qué hacer |
|---|---|---|
| Pantalla "No se pudo leer datos/productos.js" | Falta una coma, comilla o corchete | Doble clic en `VALIDAR.cmd`: te dice la línea |
| Una pieza muestra "Foto en camino" | El nombre de la foto no coincide | Revisa mayúsculas/minúsculas y la carpeta `imagenes/productos/` |
| No aparece el botón verde de WhatsApp | El número en `config.js` no es válido | Solo dígitos con indicativo, ej. `"573001234567"` |
| Al enviar un pedido sale "Así llega el mensaje" y no se abre WhatsApp | La página sigue en modo demostración | En `config.js`, `demostracion → activa: false` |
| No aparece una categoría | No tiene productos | Las categorías vacías se ocultan solas |
| Cambié algo y no se ve | El navegador guardó la versión anterior | Recarga con **Ctrl + F5** |
| Al compartir el enlace no sale foto | Falta `imagenes/portada.jpg` o `publicacion.url` | Ver `GUIA-PUBLICAR.md`, paso 5 |
| VALIDAR dice que una foto "guarda la ubicación GPS" | La foto salió del celular con el lugar donde se tomó | Pásala por Squoosh (sección 4, paso A) o: clic derecho → Propiedades → Detalles → "Quitar propiedades e información personal" |
