// ============================================================
// CONTENIDO DEL SITIO PÚBLICO DE FARMACONTROL
// Presentación, biografía, stack, propuesta de valor y datos de contacto.
// Los datos marcados con "EJEMPLO" deben reemplazarse por los reales.
//
// Al igual que equipo.js, este archivo solo exporta datos (sin JSX ni
// imágenes importadas) porque el backend lo usa como contexto de la IA.
// ============================================================

export const NEGOCIO = {
  nombre: 'FarmaControl',
  eslogan: 'Tu droguería, bajo control: del pedido al mostrador.',
  descripcion:
    'Sistema web para droguerías que une el catálogo de productos, la recepción técnica de pedidos, el inventario por lotes con vencimientos y un asistente virtual con inteligencia artificial.',
  ciudad: 'Cali, Valle del Cauca', // EJEMPLO
  horario: 'Lunes a sábado de 7:00 a. m. a 9:00 p. m.', // EJEMPLO
  correo: 'contacto@farmacontrol.example', // EJEMPLO
  telefono: '+57 300 000 0000', // EJEMPLO
  imagen: './img/banner-farmacia.svg',
  redes: [
    { red: 'Instagram', url: 'https://www.instagram.com/farmacontrol.ejemplo' }, // EJEMPLO
    { red: 'WhatsApp', url: 'https://wa.me/573000000000' }, // EJEMPLO
    { red: 'GitHub', url: 'https://github.com/usuario-ejemplo/farmacontrol' }, // EJEMPLO
  ],
}

// Biografía del proyecto (el PDF pide mínimo 3 elementos)
export const BIOGRAFIA = [
  {
    anio: 'El problema',
    icono: '📒',
    titulo: 'Inventarios en cuadernos',
    texto:
      'Muchas droguerías de barrio controlan pedidos, lotes y vencimientos en cuadernos u hojas de cálculo. Un lote vencido o un faltante se descubren tarde.',
  },
  {
    anio: '2026',
    icono: '💡',
    titulo: 'Nace FarmaControl',
    texto:
      'En la asignatura Desarrollo de Apps asistido con IA decidimos digitalizar la recepción técnica, el paso donde entra (o se rechaza) cada producto.',
  },
  {
    anio: 'Trazabilidad',
    icono: '🔍',
    titulo: 'Cada lote, con su historia',
    texto:
      'Registro sanitario INVIMA, vencimiento, cadena de frío e inspección física quedan en un acta. Lo aprobado entra al inventario; lo dudoso queda en cuarentena.',
  },
  {
    anio: 'Hoy',
    icono: '🤖',
    titulo: 'Un asistente que conoce el catálogo',
    texto:
      'Integramos un modelo de IA (Google Gemini) que responde preguntas sobre productos, disponibilidad y servicios, sin reemplazar la asesoría del químico farmacéutico.',
  },
]

// Servicios que ofrece la plataforma (también los conoce el asistente)
export const SERVICIOS = [
  'Catálogo de productos con disponibilidad, precio por caja y precio por unidad.',
  'Recepción técnica de pedidos con dictamen automático (aprobado, cuarentena o rechazado).',
  'Inventario por lotes con orden FEFO: sale primero lo que vence primero.',
  'Gestión de no conformidades: cuarentena, liberación, devolución o destrucción.',
  'Asistente virtual con IA para resolver dudas sobre el catálogo y el sistema.',
]

// Stack tecnológico (el PDF pide mínimo 3 tarjetas con imagen)
export const STACK = [
  {
    nombre: 'React 19',
    imagen: './img/stack/react.svg',
    categoria: 'Frontend',
    descripcion: 'Componentes, props y hooks (useState, useEffect, useContext) para todas las vistas.',
  },
  {
    nombre: 'Vite 8',
    imagen: './img/stack/vite.svg',
    categoria: 'Herramienta de compilación',
    descripcion: 'Servidor de desarrollo instantáneo y compilación optimizada para producción.',
  },
  {
    nombre: 'Tailwind CSS 4',
    imagen: './img/stack/tailwind.svg',
    categoria: 'Estilos',
    descripcion: 'Sistema de diseño con tokens propios (farma-azul, farma-verde) y diseño responsive.',
  },
  {
    nombre: 'Node.js + Express 5',
    imagen: './img/stack/express.svg',
    categoria: 'Backend',
    descripcion: 'API REST para inventario, recepción técnica, contacto y el puente seguro hacia la IA.',
  },
  {
    nombre: 'MySQL',
    imagen: './img/stack/mysql.svg',
    categoria: 'Base de datos',
    descripcion: 'Productos, actas, lotes e historial con transacciones para no perder información.',
  },
  {
    nombre: 'Google Gemini API',
    imagen: './img/stack/gemini.svg',
    categoria: 'Inteligencia artificial',
    descripcion: 'Modelo de lenguaje para el asistente, con prompt de sistema y control de tokens.',
  },
]

// Propuesta de valor: carrusel de la sección principal
export const PROPUESTA_CARRUSEL = [
  {
    icono: '📋',
    titulo: 'Recepción técnica sin papel',
    texto:
      'El acta guía la revisión de cada lote y emite el dictamen automáticamente: nada entra al inventario sin pasar el control.',
    dato: '3 dictámenes automáticos',
  },
  {
    icono: '⏳',
    titulo: 'Vencimientos bajo control',
    texto:
      'El inventario ordena los lotes por fecha de vencimiento (FEFO) y alerta los que están próximos a vencer.',
    dato: 'Orden FEFO',
  },
  {
    icono: '🧪',
    titulo: 'Trazabilidad por lote',
    texto:
      'Cada lote guarda su registro INVIMA, su acta de ingreso y todo su historial: liberaciones, devoluciones y destrucciones.',
    dato: 'Historial completo',
  },
  {
    icono: '📦',
    titulo: 'Stock claro para vender mejor',
    texto:
      'Métricas de stock bajo, agotados y valor del inventario para pedir a tiempo y no perder ventas.',
    dato: '4 estados de stock',
  },
  {
    icono: '🤖',
    titulo: 'Asistente con IA',
    texto:
      'Responde en segundos sobre productos, precios y disponibilidad, y deriva al químico farmacéutico lo que requiere criterio profesional.',
    dato: 'Disponible 24/7',
  },
]

// Propuesta de valor: sección secundaria (antes / con FarmaControl)
export const PROPUESTA_COMPARACION = [
  {
    antes: 'Lotes y vencimientos anotados a mano.',
    ahora: 'Lote, vencimiento e INVIMA visibles en cada producto.',
  },
  {
    antes: 'Productos dudosos mezclados con el stock vendible.',
    ahora: 'Cuarentena automática hasta que el responsable decida.',
  },
  {
    antes: 'Faltantes que se descubren cuando el cliente pregunta.',
    ahora: 'Alertas de stock bajo y agotados en el panel.',
  },
  {
    antes: 'Las mismas preguntas respondidas una y otra vez.',
    ahora: 'Un asistente con IA atiende las consultas frecuentes.',
  },
]

export const PROPUESTA_PUBLICO = [
  { icono: '🏪', titulo: 'Droguerías de barrio', texto: 'Control profesional sin software costoso.' },
  { icono: '⚕️', titulo: 'Regentes y químicos farmacéuticos', texto: 'Actas y trazabilidad listas para auditoría.' },
  { icono: '🎓', titulo: 'Formación', texto: 'Un caso real para aprender gestión farmacéutica.' },
]
