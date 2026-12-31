// ============================================================================
//  CATÁLOGO DE PRODUCTOS
//
//  Cada producto es un bloque entre llaves { ... } separado por comas.
//  Los que ves abajo son EJEMPLOS con ilustraciones: bórralos o cámbialos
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
//                       Cada opción puede llevar además, si quieres:
//                         fotos   → la foto que se muestra al elegir cada valor
//                         tonos   → el círculo de color de cada valor (código #rrggbb)
//                         precios → el precio de los valores que cuestan distinto (en una sola opción)
//                         guia    → medidas de cada talla: ["S: pecho de 84 a 88 cm", "M: ..."]
//   palabrasClave     → Opcional. Otras palabras con que la buscarían: ["saco", "suéter"]
//   disponibilidad    → "disponible" | "a-pedido" | "agotado"
//   tiempoElaboracion → Para piezas a pedido. Ej: "5 a 7 días". Deja "" si ya está lista.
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
//      { nombre: "Color", valores: ["Beige", "Rosa"], tonos: { "Beige": "#d9bf97", "Rosa": "#e09aa5" } },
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
    descripcion: "Seis cuadros con una margarita en el centro, unidos a mano. Lleva forro de tela y cierre magnético; caben el celular, la billetera y las llaves.",
    palabrasClave: ["cartera"],
    imagenes: ["bolso-rosa-palo.svg", "bolso-detalle.svg"],
    opciones: [
      {
        nombre: "Color",
        valores: ["Beige", "Rosa palo", "Verde salvia", "Terracota"],
        fotos: { "Beige": "bolso-beige.svg", "Rosa palo": "bolso-rosa-palo.svg", "Verde salvia": "bolso-verde-salvia.svg", "Terracota": "bolso-terracota.svg" },
        tonos: { "Beige": "#d9bf97", "Rosa palo": "#e09aa5", "Verde salvia": "#8fae8b", "Terracota": "#c2603f" },
      },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "",
    medidas: "28 × 22 cm, asa de 40 cm",
    materiales: "Hilo de algodón 100 %",
    destacado: false,
    etiquetas: ["nuevo"],
  },

  {
    id: "gorro-nube",
    nombre: "Gorro Nube",
    categoria: "prendas",
    precio: 48000,
    precioAntes: null,
    descripcion: "Punto elástico que se ajusta sin apretar y vuelta doble sobre las orejas. El pompón se quita para lavarlo.",
    imagenes: ["gorro-mostaza.svg"],
    opciones: [
      {
        nombre: "Talla",
        valores: ["Bebé", "Niño", "Adulto"],
        guia: ["Bebé: cabeza de 40 a 44 cm", "Niño: cabeza de 48 a 52 cm", "Adulto: cabeza de 54 a 58 cm"],
      },
      {
        nombre: "Color",
        valores: ["Crema", "Mostaza", "Gris", "Vino"],
        fotos: { "Crema": "gorro-crema.svg", "Mostaza": "gorro-mostaza.svg", "Gris": "gorro-gris.svg", "Vino": "gorro-vino.svg" },
        tonos: { "Crema": "#efe1c3", "Mostaza": "#dfa32b", "Gris": "#969da6", "Vino": "#7f2743" },
      },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "",
    medidas: "",
    materiales: "Lana acrílica hipoalergénica",
    destacado: false,
    etiquetas: [],
  },

  {
    id: "cardigan-otono",
    nombre: "Cárdigan Otoño",
    categoria: "prendas",
    precio: 260000,
    precioAntes: null,
    descripcion: "Cuerpo de cuadros con margaritas, mangas lisas y dos bolsillos. Se teje con tus medidas de pecho y largo de manga: escríbelas en las notas.",
    palabrasClave: ["saco", "suéter", "chaqueta"],
    imagenes: ["cardigan-camel.svg"],
    opciones: [
      {
        nombre: "Talla",
        valores: ["S", "M", "L", "XL"],
        guia: ["S: pecho de 84 a 88 cm", "M: pecho de 92 a 96 cm", "L: pecho de 100 a 104 cm", "XL: pecho de 108 a 112 cm"],
      },
      {
        nombre: "Color",
        valores: ["Camel", "Verde oliva", "Beige"],
        fotos: { "Camel": "cardigan-camel.svg", "Verde oliva": "cardigan-verde-oliva.svg", "Beige": "cardigan-beige.svg" },
        tonos: { "Camel": "#bd8a52", "Verde oliva": "#727a3f", "Beige": "#d9bf97" },
      },
    ],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "12 a 15 días",
    medidas: "",
    materiales: "Mezcla de lana y algodón",
    destacado: false,
    etiquetas: ["personalizable"],
  },

  {
    id: "posavasos-sol",
    nombre: "Posavasos Sol (set de 4)",
    categoria: "hogar",
    precio: 35000,
    precioAntes: 42000,
    descripcion: "Cuatro posavasos redondos con rayos en el centro y borde de ondas. El algodón aguanta tazas calientes y se lava a mano.",
    imagenes: ["posavasos-surtido.svg"],
    opciones: [
      {
        nombre: "Color",
        valores: ["Mostaza", "Terracota", "Salvia", "Surtido"],
        fotos: { "Mostaza": "posavasos-mostaza.svg", "Terracota": "posavasos-terracota.svg", "Salvia": "posavasos-verde-salvia.svg", "Surtido": "posavasos-surtido.svg" },
        tonos: { "Mostaza": "#dfa32b", "Terracota": "#c2603f", "Salvia": "#8fae8b" },
      },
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
    descripcion: "Manta gruesa de trenzas para sofá o cama, con flecos en los extremos. La doble pesa cerca de dos kilos.",
    palabrasClave: ["cobija"],
    imagenes: ["manta-terracota.svg"],
    opciones: [
      {
        nombre: "Tamaño",
        valores: ["Individual (100 × 150 cm)", "Doble (150 × 200 cm)"],
        precios: { "Doble (150 × 200 cm)": 480000 },
      },
      {
        nombre: "Color",
        valores: ["Crema", "Gris perla", "Terracota"],
        fotos: { "Crema": "manta-crema.svg", "Gris perla": "manta-gris-perla.svg", "Terracota": "manta-terracota.svg" },
        tonos: { "Crema": "#efe1c3", "Gris perla": "#c3c8cf", "Terracota": "#c2603f" },
      },
    ],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "15 a 20 días",
    medidas: "",
    materiales: "Lana gruesa",
    destacado: false,
    etiquetas: ["personalizable"],
  },

  {
    id: "osito-tomas",
    nombre: "Osito Tomás",
    categoria: "amigurumis",
    precio: 70000,
    precioAntes: null,
    descripcion: "Muñeco de punto apretado con ojos de seguridad, para que no se suelten. La bufanda se puede bordar con un nombre: escríbelo en las notas.",
    palabrasClave: ["peluche", "juguete", "bebé"],
    imagenes: ["osito-rojo.svg"],
    opciones: [
      {
        nombre: "Color de bufanda",
        valores: ["Rojo", "Azul", "Verde", "Amarillo"],
        fotos: { "Rojo": "osito-rojo.svg", "Azul": "osito-azul.svg", "Verde": "osito-verde.svg", "Amarillo": "osito-amarillo.svg" },
        tonos: { "Rojo": "#c8393b", "Azul": "#3b6ea8", "Verde": "#4c8c57", "Amarillo": "#efc13a" },
      },
    ],
    disponibilidad: "disponible",
    tiempoElaboracion: "",
    medidas: "22 cm de alto",
    materiales: "Hilo de algodón y relleno siliconado",
    destacado: false,
    etiquetas: ["personalizable"],
  },

  {
    id: "top-verano",
    nombre: "Top Verano",
    categoria: "prendas",
    precio: 85000,
    precioAntes: null,
    descripcion: "Top de tiras ajustables en punto calado de abanicos, liviano para clima cálido. Vuelve cuando llegue el hilo coral.",
    imagenes: ["top.svg"],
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
    descripcion: "Tapiz con luna, estrellas y flecos largos sobre una rama natural. El precio depende del tamaño y los colores: escríbeme y lo cotizamos.",
    imagenes: ["colgante.svg"],
    opciones: [],
    disponibilidad: "a-pedido",
    tiempoElaboracion: "7 a 10 días",
    medidas: "A tu medida",
    materiales: "Hilo de algodón y rama natural",
    destacado: false,
    etiquetas: ["personalizable"],
  },

];
