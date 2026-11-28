// ============================================================
// DATOS DEL EQUIPO (integrantes reales; experiencias y estudios aún de ejemplo)
// ------------------------------------------------------------
// Nombres, biografías, redes, experiencias y estudios son ficticios
// (marcados con "EJEMPLO"). Edita SOLO este archivo: las vistas y el
// asistente con IA (backend) leen la información desde aquí.
//
// Fotos: guarda tu imagen en frontend/public/img/ (por ejemplo
// integrante-1.jpg) y cambia la propiedad "foto" por './img/integrante-1.jpg'.
//
// Este archivo NO debe importar imágenes ni componentes: el servidor
// Express también lo lee para construir el contexto del asistente.
// ============================================================

export const INTEGRANTES = [
  {
    id: 'integrante-1',
    nombre: 'Erika Andrea Erazo Rodriguez',
    rol: 'Desarrolladora · Catálogo de productos y propuesta de valor',
    foto: './img/integrante-1.jpg',
    bio: 'Estudiante de Tecnología en Desarrollo de Software. Encargada del catálogo de productos y la propuesta de valor de FarmaControl.',
    redes: [
      { red: 'GitHub', url: 'https://github.com/eerazo96' },
      { red: 'LinkedIn', url: 'https://www.linkedin.com/in/erika-andrea-erazo-rodriguez-791645168' },
    ],
  },
  {
    id: 'integrante-2',
    nombre: 'Diogenes Bermeo Sanchez',
    rol: 'Desarrollador · Presentación, stack y chat con IA',
    foto: './img/integrante-2.jpg',
    bio: 'Estudiante de Tecnología en Desarrollo de Software. Encargado de la presentación, el stack tecnológico y el chat con IA de FarmaControl.',
    redes: [
      { red: 'GitHub', url: 'https://github.com/Diogenes1998' },
      { red: 'LinkedIn', url: 'https://www.linkedin.com/in/diogenes-bermeo-167609354' },
    ],
  },
]

// Timeline de experiencia laboral (el PDF pide mínimo 3)
export const EXPERIENCIAS = [
  {
    periodo: 'Ene 2024 – Dic 2024',
    cargo: 'Auxiliar de droguería',
    empresa: 'Droguería Salud Total', // EJEMPLO
    integrante: 'Erika Andrea Erazo Rodriguez',
    descripcion: 'Recepción de pedidos de distribuidores, verificación de lotes y fechas de vencimiento, atención al cliente.',
    tecnologias: ['Excel', 'Atención al cliente'],
  },
  {
    periodo: 'Feb 2025 – Jul 2025',
    cargo: 'Practicante de desarrollo web',
    empresa: 'Soluciones TIC del Valle', // EJEMPLO
    integrante: 'Diogenes Bermeo Sanchez',
    descripcion: 'Maquetación de interfaces con React y consumo de APIs REST para un sistema de turnos.',
    tecnologias: ['React', 'JavaScript', 'REST'],
  },
  {
    periodo: 'Ago 2025 – Dic 2025',
    cargo: 'Soporte técnico y bases de datos',
    empresa: 'Distribuidora Andina', // EJEMPLO
    integrante: 'Diogenes Bermeo Sanchez',
    descripcion: 'Consultas SQL, respaldos de MySQL y soporte a usuarios del sistema de facturación.',
    tecnologias: ['MySQL', 'SQL', 'Soporte'],
  },
  {
    periodo: 'Feb 2026 – Actualidad',
    cargo: 'Desarrolladora frontend freelance',
    empresa: 'Proyectos independientes', // EJEMPLO
    integrante: 'Erika Andrea Erazo Rodriguez',
    descripcion: 'Sitios web responsivos para pequeños comercios con React, Vite y Tailwind CSS.',
    tecnologias: ['React', 'Vite', 'Tailwind CSS'],
  },
]

// Estudios y certificaciones
export const ESTUDIOS = [
  {
    titulo: 'Tecnología en Desarrollo de Software', // EJEMPLO: verifica el nombre del programa
    institucion: 'Institución Universitaria Antonio José Camacho',
    periodo: '2024 – Actualidad',
    tipo: 'Pregrado',
  },
  {
    titulo: 'Desarrollo de Apps asistido con IA',
    institucion: 'Institución Universitaria Antonio José Camacho',
    periodo: '2026-2',
    tipo: 'Asignatura',
  },
  {
    titulo: 'Curso de React desde cero', // EJEMPLO
    institucion: 'Plataforma en línea', // EJEMPLO
    periodo: '2025',
    tipo: 'Certificación',
  },
]

// Herramientas de IA usadas por el equipo (el PDF pide mínimo 2)
export const HERRAMIENTAS_IA = [
  {
    nombre: 'Google Gemini (AI Studio)',
    imagen: './img/stack/gemini.svg',
    uso: 'Modelo de lenguaje que responde en el asistente virtual de FarmaControl, conectado por API desde Express.',
  },
  {
    nombre: 'Claude',
    imagen: './img/stack/claude.svg',
    uso: 'Asistente de programación para auditar el proyecto, revisar requisitos e integrar el chat con IA.',
  },
]
