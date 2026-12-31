# Manual: poner en marcha la tienda en otro computador

Este manual es para la persona que recibe la carpeta `tienda-crochet` (o el archivo `.zip`) y
va a usarla en su propio computador. Sigue los pasos en orden; cada uno dice qué debes ver
para saber que salió bien (✔).

---

## 0. Qué necesitas

| Necesitas | Para qué | ¿Obligatorio? |
|---|---|---|
| Windows 10 u 11 | Los archivos `.cmd` de doble clic | Sí (en Mac ver el final del manual) |
| Google Chrome o Microsoft Edge actualizado | Ver la tienda | Sí (cualquier versión de 2023 en adelante) |
| Internet | Publicar la tienda, ver las letras bonitas (sin internet la página igual funciona con letras normales) | Solo para publicar |
| Node.js (gratis) | Los botones `VALIDAR.cmd` y `PREPARAR-PUBLICACION.cmd` | No para ver la página; sí para validar y publicar (paso 5) |
| Tu número de WhatsApp | Recibir los pedidos | Sí |

---

## 1. Recibir y guardar el archivo

Vas a recibir un archivo llamado parecido a **`tienda-crochet_2026-09-14.zip`** (por WhatsApp, correo, Google Drive o USB).

1. Guárdalo en la carpeta **Descargas** (si llegó por WhatsApp Web o correo, haz clic en *Descargar*).
2. Abre el **Explorador de archivos** (tecla Windows + E) y entra a **Descargas**.
3. ✔ Debes ver el archivo `.zip` con el ícono de carpeta con cremallera.

---

## 2. Desbloquear el archivo (evita el aviso "Windows protegió su PC")

Windows marca todo lo que llega de internet y puede impedir que los botones `.cmd` se ejecuten. Se quita así, **antes de descomprimir**:

1. Clic **derecho** sobre el archivo `.zip` → **Propiedades**.
2. Abajo del todo, en la pestaña *General*, busca la casilla **"Desbloquear"** (junto al texto *"Este archivo proviene de otro equipo…"*).
3. Marca la casilla → **Aplicar** → **Aceptar**.
4. ✔ Al volver a abrir Propiedades, la casilla ya no aparece.

> Si no ves la casilla, no pasa nada: el archivo no estaba marcado. Sigue al paso 3.

---

## 3. Descomprimir en el lugar correcto

**Importante:** no abras los archivos desde dentro del `.zip` (la página se vería sin colores y sin productos). Hay que extraerlo.

1. Clic **derecho** sobre el `.zip` → **Extraer todo…**
2. Pulsa **Examinar…** y elige la carpeta **Documentos** (`C:\Users\TU-USUARIO\Documents`). Pulsa **Seleccionar carpeta**.
3. Deja marcada la casilla *"Mostrar los archivos extraídos al completar"* y pulsa **Extraer**.
4. ✔ Se abre una ventana con la carpeta **`tienda-crochet`**. Dentro debes ver, entre otros:
   `ABRIR.cmd`, `VALIDAR.cmd`, `PREPARAR-PUBLICACION.cmd`, `RESPALDAR.cmd`, `AYUDA.html`, `index.html`
   y las carpetas `datos`, `imagenes`, `css`, `js`.

> Si al extraer se creó una carpeta dentro de otra (`tienda-crochet\tienda-crochet`), entra hasta donde estén los archivos: esa es la carpeta que usarás. Puedes arrastrarla a Documentos para dejarla ordenada.

---

## 4. Primera prueba: ver la tienda

1. Dentro de `tienda-crochet`, haz **doble clic en `ABRIR.cmd`**.
2. Si aparece una ventana azul que dice **"Windows protegió su PC"**: pulsa **"Más información"** y luego **"Ejecutar de todas formas"**. (Pasa solo la primera vez y solo si no hiciste el paso 2.)
3. ✔ Se abre el navegador con la tienda **"Hebra"** y **8 piezas de ejemplo** (bolso, gorro, cárdigan, posavasos…).
4. Toca una pieza → elige un color → **Agregar al pedido**. ✔ Arriba a la derecha el carrito muestra un **1**.
5. Toca el carrito. ✔ Ves la pieza, el total y el botón verde **"Enviar pedido por WhatsApp"**.

6. Pulsa el botón verde. ✔ Aparece **"Así llega el mensaje"** con el pedido escrito. La tienda viene en modo demostración: no se envía nada hasta que la configures en el paso 6.

Si el navegador que se abrió es muy antiguo y la página se ve rota, instala Google Chrome desde <https://www.google.com/chrome> y vuelve a hacer doble clic en `ABRIR.cmd`.

---

## 5. Instalar Node.js (una sola vez, 3 minutos)

Sirve para que `VALIDAR.cmd` revise tus datos y `PREPARAR-PUBLICACION.cmd` prepare la publicación.

1. Entra a <https://nodejs.org>.
2. Pulsa el botón grande que dice **LTS** (recomendado). Se descarga `node-vXX-x64.msi`.
3. Abre el archivo descargado. En el instalador: **Next** → acepta la licencia → **Next** → **Next** → **Next** → **Install** (di *Sí* si Windows pide permiso) → **Finish**.
4. Comprobación: en `tienda-crochet` haz doble clic en **`VALIDAR.cmd`**.
   ✔ Aparece una ventana negra que termina con **`✔ Todo en orden: 8 producto(s) en 4 categoría(s).`** y un aviso de que la página está en modo demostración.
   ✖ Si dice *"hace falta Node.js"*, cierra la ventana, reinicia el computador y prueba de nuevo.

---

## 6. Poner tu número de WhatsApp (y el nombre de tu tienda)

Necesitas un editor de texto. Sirve el **Bloc de notas** que ya trae Windows. Mejor aún, **Visual Studio Code** (gratis, <https://code.visualstudio.com>), que te colorea el texto y marca errores.

> ⚠️ **Nunca** edites estos archivos con **Word** ni **WordPad**: cambian las comillas rectas `"` por comillas curvas `“ ”` y la página deja de funcionar.

1. Entra a la carpeta `datos`. Clic derecho en **`config.js`** → **Abrir con** → **Bloc de notas** (o *Visual Studio Code*).
2. Al principio, en `demostracion`, cambia `activa: true,` por `activa: false,`. Luego busca la línea `numero: "",` y escribe tu número entre las comillas: **indicativo del país + tu celular, sin +, sin espacios**.
   Colombia: `57` + 10 dígitos → `"573101234567"`.
3. En `nombre: "Hebra",` escribe el nombre de tu tienda.
4. Guarda con **Ctrl + S**. Si el Bloc de notas pregunta la codificación, elige **UTF-8**.
5. Doble clic en **`VALIDAR.cmd`**. ✔ `Todo en orden`, ya sin el aviso de demostración.
6. Doble clic en **`ABRIR.cmd`** (o recarga con **F5**). ✔ Arriba a la izquierda sale el nombre de tu tienda.
7. **Prueba real:** agrega una pieza al pedido, abre el carrito y pulsa **"Enviar pedido por WhatsApp"**.
   ✔ Se abre WhatsApp (o WhatsApp Web) con el mensaje escrito y tu número como destinatario. Envíalo: te llegará a tu propio celular. Así se verá cada pedido.

Los demás textos (eslogan, "sobre mí", envíos, pagos, preguntas, colores, Instagram) están en el mismo `config.js`, cada uno con su explicación. La guía completa es **`LEEME.md`** (o `AYUDA.html`, que se lee más cómodo).

---

## 7. Tus piezas y tus fotos

Sigue **`LEEME.md` → sección 4** (también está en `AYUDA.html`). Resumen:

1. Fotos cuadradas, reducidas a 1000 px y menos de 300 KB (en <https://squoosh.app>), con nombre en minúsculas sin espacios ni tildes: `bolso-azul-1.jpg`.
2. Cópialas a `imagenes/productos/`.
3. En `datos/productos.js` copia la plantilla que está arriba del archivo, pégala y rellena los campos.
4. **`VALIDAR.cmd`** → ✔ `Todo en orden`. → **F5** en la página.
5. Cuando tengas las tuyas, borra los 8 productos de ejemplo y los dibujos `.svg`.

---

## 8. Publicar en internet

Cuando la tienda tenga tu número y tus piezas, sigue **`GUIA-PUBLICAR.md`** (Netlify, gratis, ~10 minutos). Empieza con doble clic en **`PREPARAR-PUBLICACION.cmd`**.

---

## 9. Respaldos (haz uno antes de cambios grandes)

1. Doble clic en **`RESPALDAR.cmd`**.
2. ✔ Dice `Respaldo creado: …\respaldos-tienda-crochet\tienda-crochet_FECHA.zip`.
3. Copia ese `.zip` a un USB o a Google Drive de vez en cuando. Si algo se daña, extraes ese zip y recuperas todo.

Para pasar la tienda a **otro** computador más adelante: `RESPALDAR.cmd` → envía el `.zip` → en el otro computador se repiten los pasos 1 a 4 de este manual.

---

## 10. Si algo sale mal

| Qué pasa | Por qué | Solución |
|---|---|---|
| "Windows protegió su PC" al abrir un `.cmd` | El archivo venía marcado de internet | *Más información* → *Ejecutar de todas formas*. O clic derecho en el `.cmd` → Propiedades → **Desbloquear** |
| La página se ve sin colores ni productos | La abriste desde dentro del `.zip` | Haz el paso 3 (Extraer todo) y abre desde la carpeta extraída |
| Pantalla "No se pudo leer datos/config.js" | Falta una coma o una comilla | `VALIDAR.cmd` te dice la línea exacta |
| `VALIDAR.cmd` dice "hace falta Node.js" | No está instalado o falta reiniciar | Paso 5; reinicia el computador tras instalar |
| Se ven símbolos raros en vez de tildes | El editor guardó en otra codificación | Al guardar en el Bloc de notas elige **UTF-8**; en VS Code, abajo a la derecha debe decir *UTF-8* |
| Todo dejó de funcionar tras editar | Comillas curvas (Word) o llave borrada | Abre con Bloc de notas, revisa la línea que marca `VALIDAR.cmd`, o restaura desde el último respaldo |
| El botón verde no aparece | Número de WhatsApp inválido | Solo dígitos con indicativo, ej. `"573101234567"` |
| Cambié algo y no se ve | El navegador guardó la versión vieja | **Ctrl + F5** |
| La carpeta está en OneDrive y aparecen nubes en los íconos | Archivos "solo en la nube" | Clic derecho en la carpeta `tienda-crochet` → *Conservar siempre en este dispositivo* |

---

## 11. Si el computador es Mac o Linux

- La página funciona igual: doble clic en `index.html`.
- Los `.cmd` no existen allí. Para validar: instala Node.js, abre *Terminal*, escribe `cd ` (con espacio), arrastra la carpeta `tienda-crochet` a la ventana, pulsa Enter, y luego escribe `node herramientas/validar.mjs` y Enter.
- Para preparar la publicación: `node herramientas/sincronizar-metadatos.mjs`.

---

## Lista de comprobación final

- [ ] Extraje el `.zip` en Documentos y abro la tienda desde la carpeta `tienda-crochet` (no desde el zip).
- [ ] `ABRIR.cmd` muestra la tienda con mi nombre.
- [ ] Instalé Node.js y `VALIDAR.cmd` dice `Todo en orden`.
- [ ] Puse mi número de WhatsApp y me llegó un pedido de prueba a mi celular.
- [ ] Hice un respaldo con `RESPALDAR.cmd`.
- [ ] Siguiente: agregar mis piezas (`LEEME.md`) y publicar (`GUIA-PUBLICAR.md`).
