// ============================================================================
//  CATÁLOGO DE PRODUCTOS
//
//  Cada producto es un bloque entre llaves { ... } separado por comas.
//  Los que ves abajo son EJEMPLOS con fotos de muestra: bórralos o cámbialos
//  por los tuyos. Las fotos van en la carpeta  imagenes/productos/
//
//  ─── Campos de cada producto ─────────────────────────────────────────────
//   id                → OBLIGATORIO. Único, en minúsculas, sin tildes ni espacios (usa guiones).
//                       Sirve para el enlace de la pieza: tu-sitio/#p/bolso-margarita
//   nombre            → OBLIGATORIO. Nombre que ve el cliente.
//   categoria         → OBLIGATORIO. Uno de los "id" de categorías de datos/config.js
//   precio            → Número sin puntos ni símbolos: 95000. Escribe null si es "consultar precio".
//   precioAntes       → Opcional. Precio tachado para mostrar descuento. Debe ser mayor que precio.
//   descripcion       → Texto que aparece al abrir la pieza. Puedes usar \n para saltar de línea.
//   imagenes          → Lista de fotos: ["foto-1.jpg", "foto-2.jpg"]. La primera es la principal.
//                       Los nombres deben coincidir EXACTAMENTE (mayúsculas incluidas) con el archivo.
//   opciones          → Lo que el cliente elige: colores, tallas... Deja [] si no aplica.
//   disponibilidad    → "disponible" | "a-pedido" | "agotado"
//   tiempoElaboracion → Opcional. Ej: "5 a 7 días"
//   medidas           → Opcional. Ej: "30 × 25 cm"
//   materiales        → Opcional. Ej: "Hilo de algodón 100 %"
//   destacado         → true para que aparezca en "Los favoritos" arriba del catálogo; false si no.
//   etiquetas         → Opcional. Lista de: "nuevo", "oferta", "personalizable". Deja [] si no aplica.
//
//  ─── Plantilla para copiar y pegar ───────────────────────────────────────
//  {
//    id: "mi-producto",
//    nombre: "Mi producto",
//    categoria: "accesorios",
//    precio: 50000,
//    precioAntes: null,
//    descripcion: "Descripción de la pieza.",
//    imagenes: ["mi-producto-1.jpg"],
//    opciones: [
//      { nombre: "Color", valores: ["Beige", "Rosa"] },
//    ],
//    disponibilidad: "disponible",
//    tiempoElaboracion: "",
//    medidas: "",
//    materiales: "",
//    destacado: false,
//    etiquetas: [],
//  },
//
//  Después de editar, haz doble clic en VALIDAR.cmd: te dirá si falta una coma,
//  si una foto no existe o si una categoría está mal escrita.
// ============================================================================

window.TIENDA_PRODUCTOS = [

  {
    id: "bolso-margarita",
    nombre: "Bolso Margarita",
    categoria: "accesorios",
    precio: 95000,
    precioAntes: null,
    descripcion: "Bolso de mano tejido en punto margarita con forro interior de tela y cierre magnético. Perfecto para el día a día: cabe el celular, la billetera y las llaves.\nCada bolso se teje a mano, así que cada uno es ligeramente distinto.",
    imagenes: ["ejemplo-bolso-1.svg", "ejemplo-bolso-2.svg"],
    opciones: [
      { nombre: "Color", valores: ["Beige", "Rosa palo", "Verde salvia", "Terracota"] },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "3 a 5 días",
    medidas: "28 × 22 cm, asa de 40 cm",
    materiales: "Hilo de algodón 100 %",
    destacado: true,
    etiquetas: ["nuevo"],
  },

  {
    id: "gorro-nube",
    nombre: "Gorro Nube",
    categoria: "prendas",
    precio: 48000,
    precioAntes: null,
    descripcion: "Gorro abrigado en punto elástico, suave al tacto y sin costuras que molesten. Con pompón desmontable.",
    imagenes: ["ejemplo-gorro.svg"],
    opciones: [
      { nombre: "Talla", valores: ["Bebé", "Niño", "Adulto"] },
      { nombre: "Color", valores: ["Crema", "Mostaza", "Gris", "Vino"] },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "2 a 4 días",
    medidas: "",
    materiales: "Lana acrílica hipoalergénica",
    destacado: true,
    etiquetas: [],
  },

  {
    id: "cardigan-otono",
    nombre: "Cárdigan Otoño",
    categoria: "prendas",
    precio: 260000,
    precioAntes: null,
    descripcion: "Cárdigan largo de manga ancha con bolsillos, tejido en punto granny moderno. Abrigado pero ligero, ideal para las tardes frías.",
    imagenes: ["ejemplo-cardigan.svg"],
    opciones: [
      { nombre: "Talla", valores: ["S", "M", "L", "XL"] },
      { nombre: "Color", valores: ["Camel", "Verde oliva", "Beige"] },
    ],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "12 a 15 días",
    medidas: "",
    materiales: "Mezcla de lana y algodón",
    destacado: true,
    etiquetas: ["personalizable"],
  },

  {
    id: "posavasos-sol",
    nombre: "Posavasos Sol (set de 4)",
    categoria: "hogar",
    precio: 35000,
    precioAntes: 42000,
    descripcion: "Set de cuatro posavasos redondos con borde en punto piña. Lavables a mano; protegen la mesa y le dan un toque cálido.",
    imagenes: ["ejemplo-posavasos.svg"],
    opciones: [
      { nombre: "Color", valores: ["Mostaza", "Terracota", "Salvia", "Surtido"] },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "",
    medidas: "11 cm de diámetro",
    materiales: "Hilo de algodón",
    destacado: false,
    etiquetas: ["oferta"],
  },

  {
    id: "manta-abrazo",
    nombre: "Manta Abrazo",
    categoria: "hogar",
    precio: 320000,
    precioAntes: null,
    descripcion: "Manta gruesa para sofá o cama, tejida en punto trenzado con lana extra suave. Pesa lo justo para sentir el abrazo.",
    imagenes: ["ejemplo-manta.svg"],
    opciones: [
      { nombre: "Tamaño", valores: ["Individual (100 × 150 cm)", "Doble (150 × 200 cm)"] },
      { nombre: "Color", valores: ["Crema", "Gris perla", "Terracota"] },
    ],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "15 a 20 días",
    medidas: "",
    materiales: "Lana premium extra suave",
    destacado: false,
    etiquetas: ["personalizable"],
  },

  {
    id: "osito-tomas",
    nombre: "Osito Tomás",
    categoria: "amigurumis",
    precio: 70000,
    precioAntes: null,
    descripcion: "Amigurumi de oso con bufanda, relleno de fibra siliconada y ojos de seguridad. Puedes pedirlo con el nombre bordado en la bufanda.",
    imagenes: ["ejemplo-osito.svg"],
    opciones: [
      { nombre: "Color de bufanda", valores: ["Rojo", "Azul", "Verde", "Amarillo"] },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "4 a 6 días",
    medidas: "22 cm de alto",
    materiales: "Hilo de algodón y relleno siliconado",
    destacado: true,
    etiquetas: ["personalizable"],
  },

  {
    id: "top-verano",
    nombre: "Top Verano",
    categoria: "prendas",
    precio: 85000,
    precioAntes: null,
    descripcion: "Top de tiras ajustables en punto calado, fresco y liviano. Ideal para clima cálido.",
    imagenes: ["ejemplo-top.svg"],
    opciones: [
      { nombre: "Talla", valores: ["S", "M", "L"] },
    ],
    disponibilidad: "agotado",
    tiempoElaboracion: "",
    medidas: "",
    materiales: "Hilo de algodón",
    destacado: false,
    etiquetas: [],
  },

  {
    id: "colgante-luna",
    nombre: "Colgante de pared Luna",
    categoria: "hogar",
    precio: null,
    precioAntes: null,
    descripcion: "Tapiz decorativo con luna y flecos largos sobre rama de madera natural. Se hace en el tamaño y los colores que quieras: escríbeme y cotizamos.",
    imagenes: ["ejemplo-colgante.svg"],
    opciones: [],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "7 a 10 días",
    medidas: "A tu medida",
    materiales: "Hilo de algodón y rama natural",
    destacado: false,
    etiquetas: ["personalizable"],
  },

];
