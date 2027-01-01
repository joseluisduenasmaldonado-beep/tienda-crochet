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

  // ----------------------------------------------------------- DEMOSTRACIÓN
  demostracion: {
    // true  = página de muestra: avisa arriba que es un ejemplo y los pedidos se
    //         muestran en pantalla, sin enviarse a nadie.
    // false = tienda real: los botones abren WhatsApp con el número de más abajo.
    activa: true,
  },

  // ---------------------------------------------------------------- NEGOCIO
  negocio: {
    nombre: "Hebra",
    eslogan: "Crochet hecho a mano",
    // Descripción corta: la usan Google y WhatsApp cuando alguien comparte el enlace.
    descripcion: "Bolsos, gorros, mantas y muñecos tejidos a mano en crochet. Elige la pieza, el color y la talla, y pide por WhatsApp.",
    ciudad: "Bogotá, Colombia",
  },

  // --------------------------------------------------------------- WHATSAPP
  whatsapp: {
    // Número con el indicativo del país y SIN el signo +, sin espacios ni guiones.
    // Colombia: 57 seguido de tu celular de 10 dígitos. Ejemplo: "573001234567"
    // México: 521 + 10 dígitos. España: 34 + 9 dígitos. Argentina: 549 + número.
    // Puede quedar "" solo mientras demostracion → activa sea true.
    numero: "",
    // Mensaje que aparece ya escrito cuando alguien toca el botón verde de WhatsApp.
    saludo: "¡Hola! Vi tu catálogo de crochet y quiero más información.",
  },

  // ------------------------------------------------------------------ REDES
  redes: {
    // Escribe la dirección completa (empieza por https://). Deja "" si no tienes.
    instagram: "",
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
  // "icono" es opcional: un emoji que sale antes del nombre, por ejemplo "🧸".
  categorias: [
    { id: "prendas",    nombre: "Prendas",    icono: "" },
    { id: "accesorios", nombre: "Accesorios", icono: "" },
    { id: "hogar",      nombre: "Hogar",      icono: "" },
    { id: "amigurumis", nombre: "Amigurumis", icono: "" },
  ],

  // ---------------------------------------------------------------- PORTADA
  portada: {
    titulo: "Tejido a mano, en tu color y a tu medida",
    subtitulo: "Bolsos, gorros, mantas y muñecos en crochet. Eliges la pieza, el color y la talla, y el pedido llega por WhatsApp.",
    botonTexto: "Ver catálogo",
    // Foto (opcional). Cópiala en la carpeta imagenes/ y escribe aquí su nombre, por
    // ejemplo "portada.jpg". Con "" aparece el nombre de tu tienda tejido en crochet.
    imagen: "",
  },

  // --------------------------------------------------------------- SOBRE MÍ
  sobreMi: {
    titulo: "Un taller pequeño, una pieza a la vez",
    parrafos: [
      "En Hebra no hay máquinas de tejer: cada pieza sale de una aguja de crochet y un ovillo. Un gorro toma dos tardes; una manta doble, casi tres semanas.",
      "Por eso las piezas grandes se hacen a pedido. Así la talla es la tuya, el color es el que elegiste y no se teje de más.",
    ],
    // Tu foto (opcional). Cópiala en la carpeta imagenes/ y escribe su nombre, ej. "sobre-mi.jpg".
    imagen: "taller.svg",
  },

  // ------------------------------------------------------------- CÓMO PEDIR
  comoPedir: [
    { titulo: "Elige tus piezas",             texto: "Abre una pieza, escoge color y talla y agrégala. Puedes juntar varias en el mismo pedido." },
    { titulo: "Envía el pedido por WhatsApp", texto: "La lista sale ya escrita, con cantidades y total. Solo falta tocar enviar." },
    { titulo: "Confirmamos y tejemos",        texto: "Te respondo con el tiempo de entrega y el costo del envío. Con el abono empiezo a tejer." },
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
      respuesta: "Las piezas disponibles se envían en 1 a 2 días hábiles. Las que se hacen a pedido tardan entre 7 y 20 días según el tamaño; el tiempo exacto aparece en cada pieza.",
    },
    {
      pregunta: "¿Puedo pedir un color o tamaño diferente?",
      respuesta: "Sí, en las piezas marcadas como personalizables. Escríbelo en las notas del pedido y te confirmo si hay hilo de ese color.",
    },
    {
      pregunta: "¿Cómo cuido mis tejidos?",
      respuesta: "Lávalos a mano con agua fría y jabón suave, no los retuerzas y sécalos en horizontal a la sombra.",
    },
    {
      // Texto de ejemplo: escribe tu propia política y revisa que cumpla la ley de tu país.
      pregunta: "¿Puedo cambiar una pieza?",
      respuesta: "Sí. Si la talla no te queda, escríbeme en los 5 días siguientes a recibirla, sin usar, y la cambiamos. Las tejidas con tus medidas se ajustan sin costo la primera vez.",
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
    url: "https://joseluisduenasmaldonado-beep.github.io/tienda-crochet",
    // Foto que aparece al compartir el enlace. Cópiala en la carpeta imagenes/.
    // JPG o PNG, idealmente de 1200 × 630 píxeles.
    imagenCompartir: "portada.jpg",
  },

  // ------------------------------------------------------------- DESARROLLO
  // Crédito de quien hizo la página, en el pie. Deja nombre: "" para quitarlo.
  desarrollo: {
    nombre: "NEW TECH",
    enlace: "https://github.com/joseluisduenasmaldonado-beep",
  },

  // ----------------------------------------------------------------- COLORES
  // Usa códigos de color de 6 cifras (#rrggbb). Puedes elegirlos en https://htmlcolorcodes.com
  // El primario lleva letra blanca encima: elige uno oscuro o intenso.
  // La portada lleva letra oscura encima: elige un tono claro. Si la borras, sale un tono claro del primario.
  colores: {
    primario: "#a14f68",    // títulos de portada, botones y precios (rosa oscuro)
    secundario: "#55776b",  // detalles y etiquetas (salvia)
    acento: "#f6d9a8",      // avisos y ofertas (mantequilla)
    fondo: "#fffaf8",       // fondo de la página (blanco rosado)
    texto: "#4a3540",       // color del texto (ciruela suave)
    portada: "#f6dfe2",     // fondo de la portada y del pie (rosa empolvado)
  },
};
