# Seguridad — Tienda de crochet

## Reportar una vulnerabilidad

Si encuentras un fallo de seguridad, **no abras un issue público**. Usa
**Security → Report a vulnerability** en este repositorio (reporte privado de GitHub).

## Cómo está protegida la tienda

Es un sitio **estático**: no hay servidor, base de datos, usuarios ni contraseñas, y no
recibe pagos. Los pedidos se envían por WhatsApp desde el teléfono del cliente. Eso deja
fuera la mayoría de los ataques; lo que queda por cuidar es el contenido y la privacidad.

| Medida | Dónde |
|---|---|
| Todo el texto de los datos se pinta con `textContent`/`createElement`, nunca `innerHTML` (evita inyectar código desde `config.js` o `productos.js`) | `js/ui/`, regla en `docs/ARQUITECTURA.md` |
| Sin `eval`, sin scripts de terceros ni analíticas | `js/` |
| Enlaces externos con `target="_blank" rel="noopener"` | `index.html` |
| Redes sociales solo se muestran si la URL empieza por `http(s)://` (bloquea `javascript:`) | `js/ui/secciones.js` |
| El mensaje de WhatsApp se codifica con `encodeURIComponent` y el número se limpia a solo dígitos | `js/nucleo/pedido.js` |
| En modo demostración ningún botón enlaza a WhatsApp: el pedido se muestra en pantalla y no sale del navegador | `js/ui/whatsapp.js` |
| `VALIDAR.cmd` frena fotos que guardan la ubicación GPS donde se tomaron | `herramientas/ubicacion-fotos.mjs` |
| HTTPS forzado por GitHub Pages | Settings → Pages |
| Escaneo de secretos con push protection, Dependabot para las actions y CodeQL en cada PR | `.github/` |
| La CI corre con permisos de solo lectura | `.github/workflows/ci.yml` |
| Commits con el correo *noreply* de GitHub | configuración del repo |

### Limitaciones conocidas (decisiones tomadas)

- **Sin Content-Security-Policy:** GitHub Pages no permite cabeceras propias y una CSP por `<meta>`
  rompería la página al abrirla con doble clic (`file://`). El riesgo es bajo porque no se usa `innerHTML`
  ni scripts externos.
- **Google Fonts:** el navegador del visitante pide las fuentes a Google. Si algún día se quiere evitar,
  se pueden descargar las fuentes a `css/` y quitar los `<link>` de `index.html`.

## Qué NO poner en los datos

Todo lo que está en `datos/` e `imagenes/` es **público** en cuanto se sube a GitHub (también el historial).
- Sí: nombre de la tienda, WhatsApp de ventas, ciudad, redes de la tienda.
- No: cédula, dirección de la casa, correo o teléfono personal que no sea para ventas, fotos con GPS,
  datos de clientes o pedidos.

## Si pasa algo (protocolo de incidentes)

| Situación | Qué hacer |
|---|---|
| Se publicó un dato personal o una foto con ubicación | Quitarlo de `datos/` o `imagenes/`, validar y publicar. Queda en el historial de GitHub: si es grave, pedir ayuda para limpiar el historial y considerar ese dato expuesto. |
| La página muestra algo que nadie puso | Revisar **Code → commits** en GitHub; volver a la versión anterior con `git revert` y cambiar la contraseña de GitHub y activar 2FA. |
| Alguien se hace pasar por la tienda | La tienda solo atiende por el WhatsApp de `config.js`; avisarlo en redes. |
| Alerta de Dependabot o CodeQL | Revisar la pestaña **Security**; fusionar el PR si la CI pasa. |
