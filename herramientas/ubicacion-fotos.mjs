/**
 * Detecta si una foto guarda la ubicación GPS en sus metadatos (EXIF).
 *
 * Los celulares suelen anotar dónde se tomó cada foto. Publicada en la web,
 * esa coordenada revela la casa o el taller de la dueña. Este módulo solo LEE:
 * busca la etiqueta de latitud dentro del bloque EXIF de JPEG, PNG y WebP.
 */

const ETIQUETA_GPS = 0x8825; // puntero al bloque GPS dentro de IFD0
const ETIQUETA_LATITUD = 0x0002;

/** Recorre un bloque TIFF (el formato interno de EXIF) y dice si trae latitud. */
function tiffTieneLatitud(tiff) {
  if (tiff.length < 8) return false;
  const orden = tiff.toString('latin1', 0, 2);
  if (orden !== 'II' && orden !== 'MM') return false;
  const le = orden === 'II';
  const u16 = (o) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
  const u32 = (o) => (le ? tiff.readUInt32LE(o) : tiff.readUInt32BE(o));

  const buscarEtiqueta = (inicioIfd, etiqueta) => {
    if (inicioIfd + 2 > tiff.length) return null;
    const cantidad = u16(inicioIfd);
    for (let i = 0; i < cantidad; i += 1) {
      const entrada = inicioIfd + 2 + i * 12;
      if (entrada + 12 > tiff.length) return null;
      if (u16(entrada) === etiqueta) return entrada;
    }
    return null;
  };

  const ifd0 = u32(4);
  const entradaGps = buscarEtiqueta(ifd0, ETIQUETA_GPS);
  if (entradaGps === null) return false;
  const ifdGps = u32(entradaGps + 8);
  return buscarEtiqueta(ifdGps, ETIQUETA_LATITUD) !== null;
}

/** Bloques EXIF (TIFF) de un JPEG: segmentos APP1 que empiezan con "Exif\0\0". */
function bloquesJpeg(buf) {
  const bloques = [];
  let o = 2;
  while (o + 4 <= buf.length && buf[o] === 0xff) {
    const marcador = buf[o + 1];
    if (marcador === 0xda || marcador === 0xd9) break; // empieza la imagen o termina el archivo
    const largo = buf.readUInt16BE(o + 2);
    if (marcador === 0xe1 && buf.toString('latin1', o + 4, o + 10) === 'Exif\0\0') {
      bloques.push(buf.subarray(o + 10, o + 2 + largo));
    }
    o += 2 + largo;
  }
  return bloques;
}

/** Bloques EXIF de un PNG (fragmento "eXIf"). */
function bloquesPng(buf) {
  const bloques = [];
  let o = 8;
  while (o + 8 <= buf.length) {
    const largo = buf.readUInt32BE(o);
    const tipo = buf.toString('latin1', o + 4, o + 8);
    if (tipo === 'eXIf') bloques.push(buf.subarray(o + 8, o + 8 + largo));
    if (tipo === 'IEND') break;
    o += 12 + largo;
  }
  return bloques;
}

/** Bloques EXIF de un WebP (fragmento "EXIF" dentro de RIFF). */
function bloquesWebp(buf) {
  const bloques = [];
  let o = 12;
  while (o + 8 <= buf.length) {
    const tipo = buf.toString('latin1', o, o + 4);
    const largo = buf.readUInt32LE(o + 4);
    if (tipo === 'EXIF') {
      let datos = buf.subarray(o + 8, o + 8 + largo);
      if (datos.toString('latin1', 0, 6) === 'Exif\0\0') datos = datos.subarray(6);
      bloques.push(datos);
    }
    o += 8 + largo + (largo % 2);
  }
  return bloques;
}

/**
 * @param {Buffer} buf contenido del archivo
 * @returns {boolean} true si la foto guarda latitud GPS
 */
export function tieneUbicacionGps(buf) {
  try {
    let bloques = [];
    if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) bloques = bloquesJpeg(buf);
    else if (buf.toString('latin1', 1, 4) === 'PNG') bloques = bloquesPng(buf);
    else if (buf.toString('latin1', 0, 4) === 'RIFF' && buf.toString('latin1', 8, 12) === 'WEBP') bloques = bloquesWebp(buf);
    return bloques.some(tiffTieneLatitud);
  } catch {
    return false; // archivo dañado o formato raro: no es asunto de esta comprobación
  }
}
