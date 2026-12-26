// ============================================================================
//  CONFIGURACIÓN DE LA TIENDA
//
//  Este es el ÚNICO archivo que necesitas editar para cambiar el nombre,
//  el WhatsApp, las redes, los colores y los textos de la página.
//
//  Reglas para no romper el archivo:
//    - Los textos van entre comillas dobles:  "así"
//    - Cada dato termina en coma:  nombre: "Hebra",
//    - No borres las llaves { } ni los corchetes [ ]
//    - Si un texto lleva comillas dentro, usa comillas simples: "el 'Osito' feliz"
//    - Para dejar algo vacío escribe ""  (dos comillas seguidas)
//    - Las líneas que empiezan con // son comentarios: no afectan la página
//
//  Después de editar, haz doble clic en VALIDAR.cmd para comprobar que todo
//  quedó bien. Luego abre la página (ABRIR.cmd) y recarga con F5.
// ============================================================================

window.TIENDA_CONFIG = {

  // ---------------------------------------------------------------- NEGOCIO
  negocio: {
    nombre: "Hebra",
    eslogan: "Tejido a mano, hecho con calma",
    // Descripción corta: la usan Google y WhatsApp cuando alguien comparte el enlace.
    descripcion: "Prendas, accesorios y decoración para el hogar tejidos a mano en crochet. Piezas únicas hechas a pedido con hilos de calidad.",
    ciudad: "Bogotá, Colombia",
  },

  // --------------------------------------------------------------- WHATSAPP
  whatsapp: {
    // Número con el indicativo del país y SIN el signo +, sin espacios ni guiones.
    // Colombia: 57 seguido de tu celular de 10 dígitos. Ejemplo: "573001234567"
    // México: 521 + 10 dígitos. España: 34 + 9 dígitos. Argentina: 549 + número.
    numero: "573001234567",
    // Mensaje que aparece ya escrito cuando alguien toca el botón verde de WhatsApp.
    saludo: "¡Hola! Vi tu catálogo de crochet y quiero más información 🧶",
  },

  // ------------------------------------------------------------------ REDES
  redes: {
    // Escribe la dirección completa (empieza por https://). Deja "" si no tienes.
    instagram: "https://www.instagram.com/tu_usuario",
    facebook: "",
    tiktok: "",
  },

  // ----------------------------------------------------------------- MONEDA
  moneda: {
    codigo: "COP",     // COP (pesos colombianos), MXN, USD, EUR, ARS, CLP, PEN, UYU...
    locale: "es-CO",   // Cómo se escriben los números: es-CO, es-MX, es-ES, es-AR, es-CL...
    decimales: 0,      // 0 para pesos colombianos o chilenos; 2 para dólares, euros o pesos mexicanos
  },

  // ------------------------------------------------------------- CATEGORÍAS
  // El "id" es lo que escribes en cada producto (datos/productos.js).
  // Solo minúsculas, sin tildes ni espacios. El orden aquí es el orden en la página.
  categorias: [
    { id: "prendas",    nombre: "Prendas",    icono: "🧥" },
    { id: "accesorios", nombre: "Accesorios", icono: "👜" },
    { id: "hogar",      nombre: "Hogar",      icono: "🏡" },
    { id: "amigurumis", nombre: "Amigurumis", icono: "🧸" },
  ],

  // ---------------------------------------------------------------- PORTADA
  portada: {
    titulo: "Piezas únicas tejidas a mano",
    subtitulo: "Prendas, accesorios y detalles para tu hogar hechos en crochet, con hilos de calidad y mucho cariño.",
    botonTexto: "Ver catálogo",
    // Foto de fondo (opcional). Cópiala en la carpeta imagenes/ y escribe aquí su nombre,
    // por ejemplo "portada.jpg". Deja "" para usar el fondo de colores.
    imagen: "",
  },

  // --------------------------------------------------------------- SOBRE MÍ
  sobreMi: {
    titulo: "Hola, soy quien teje detrás de Hebra",
    parrafos: [
      "Aprendí crochet de mi abuela y desde entonces no he soltado la aguja. Cada pieza la tejo a mano, puntada a puntada, en mi taller.",
      "Trabajo con hilos de algodón y lanas suaves, y me encanta hacer piezas personalizadas: elige el color, la talla o el detalle que quieras.",
    ],
    // Tu foto (opcional). Cópiala en la carpeta imagenes/ y escribe su nombre, ej. "sobre-mi.jpg".
    imagen: "",
  },

  // ------------------------------------------------------------- CÓMO PEDIR
  comoPedir: [
    { titulo: "Elige tus piezas",             texto: "Explora el catálogo y agrega lo que te guste a tu pedido. En cada pieza puedes elegir color o talla." },
    { titulo: "Envía el pedido por WhatsApp", texto: "Al tocar 'Enviar pedido' se abre WhatsApp con tu lista ya escrita. Solo tienes que enviarla." },
    { titulo: "Confirmamos y tejemos",        texto: "Te confirmo disponibilidad, tiempo de elaboración y costo de envío. Luego empiezo a tejer tu pedido." },
  ],

  // ------------------------------------------------------------------ ENVÍOS
  envios: {
    texto: [
      "Envíos a toda Colombia por transportadora. El costo depende de la ciudad y se confirma por WhatsApp antes de pagar.",
      "En Bogotá también puedes recoger en punto de encuentro sin costo.",
    ],
  },

  // ------------------------------------------------------------------- PAGOS
  pagos: ["Nequi", "Daviplata", "Transferencia Bancolombia", "Efectivo al recoger"],

  // ------------------------------------------------------ PREGUNTAS FRECUENTES
  preguntas: [
    {
      pregunta: "¿Cuánto tarda mi pedido?",
      respuesta: "Las piezas disponibles se envían en 1 a 2 días hábiles. Las que se hacen a pedido tardan entre 5 y 15 días según el tamaño; el tiempo exacto aparece en cada producto.",
    },
    {
      pregunta: "¿Puedo pedir un color o tamaño diferente?",
      respuesta: "¡Claro! Casi todas las piezas se pueden personalizar. Escríbelo en las notas del pedido o cuéntame por WhatsApp.",
    },
    {
      pregunta: "¿Cómo cuido mis tejidos?",
      respuesta: "Lávalos a mano con agua fría y jabón suave, no los retuerzas y sécalos en horizontal a la sombra.",
    },
    {
      pregunta: "¿Necesito pagar por adelantado?",
      respuesta: "Para piezas a pedido se pide un abono del 50 % para comprar los materiales; el resto al entregar.",
    },
  ],

  // ------------------------------------------------------------ PUBLICACIÓN
  publicacion: {
    // Dirección donde quedó publicada la página (la sabrás al terminar docs/GUIA-PUBLICAR.md).
    // Ejemplo: "https://hebra.netlify.app". Sirve para que al compartir el enlace por
    // WhatsApp salga la foto. Deja "" mientras no esté publicada.
    url: "",
    // Foto que aparece al compartir el enlace. Cópiala en la carpeta imagenes/.
    // JPG o PNG, idealmente de 1200 × 630 píxeles.
    imagenCompartir: "portada.jpg",
  },

  // ----------------------------------------------------------------- COLORES
  // Usa códigos de color de 6 cifras (#rrggbb). Puedes elegirlos en https://htmlcolorcodes.com
  colores: {
    primario: "#c4655a",    // botones y precios (terracota)
    secundario: "#7d9b84",  // detalles y etiquetas (verde salvia)
    acento: "#e8c07a",      // toques cálidos (mostaza suave)
    fondo: "#fbf6ef",       // fondo de la página (crema)
    texto: "#3b2f2a",       // color del texto (café oscuro)
  },
};
