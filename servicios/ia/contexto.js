// ============================================================
// CONTEXTO DEL ASISTENTE (lo que la IA "sabe" de FarmaControl)
//
// Optimización de tokens:
//  · Contexto RESUMIDO: una línea por producto, sin campos que la IA no necesita
//    (ni cajas exactas, ni lotes, ni actas).
//  · Datos del sitio en viñetas cortas, leídos de frontend/src/data
//    (la misma información que muestran las vistas: sin duplicar ni inventar).
//  · Caché: el texto del sitio se arma una sola vez y el catálogo se
//    reutiliza durante 60 s, en lugar de consultar MySQL en cada mensaje.
// ============================================================
const { pool } = require('../baseDatos');
const { leerMedicamentos } = require('../inventarioServicio');
const { importarDesdeFrontend } = require('../reglasCompartidas');
const { LIMITES } = require('./configuracionIA');

const formatoPesos = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

// Mismos umbrales que el frontend (frontend/src/data/constantes.js)
function disponibilidad(cajas) {
  if (cajas <= 0) return 'agotado';
  if (cajas < 10) return 'pocas unidades';
  return 'disponible';
}

let sitioEnCache = null;

async function resumenSitio() {
  if (!sitioEnCache) {
    sitioEnCache = Promise.all([
      importarDesdeFrontend('data/sitio.js'),
      importarDesdeFrontend('data/equipo.js'),
    ])
      .then(([sitio, equipo]) => {
        const { NEGOCIO, BIOGRAFIA, SERVICIOS, STACK, PROPUESTA_CARRUSEL } = sitio;
        const { INTEGRANTES, EXPERIENCIAS, HERRAMIENTAS_IA } = equipo;

        return [
          `FarmaControl: ${NEGOCIO.descripcion}`,
          `Ubicación: ${NEGOCIO.ciudad}. Horario: ${NEGOCIO.horario}. Correo: ${NEGOCIO.correo}. Teléfono: ${NEGOCIO.telefono}.`,
          `Equipo: ${INTEGRANTES.map((persona) => `${persona.nombre} (${persona.rol})`).join('; ')}.`,
          `Historia: ${BIOGRAFIA.map((hito) => `${hito.titulo}: ${hito.texto}`).join(' ')}`,
          `Servicios:\n- ${SERVICIOS.join('\n- ')}`,
          `Propuesta de valor:\n- ${PROPUESTA_CARRUSEL.map((item) => `${item.titulo}: ${item.texto}`).join('\n- ')}`,
          `Tecnologías: ${STACK.map((item) => item.nombre).join(', ')}. Herramientas de IA usadas: ${HERRAMIENTAS_IA.map((item) => item.nombre).join(', ')}.`,
          `Experiencia del equipo: ${EXPERIENCIAS.map((item) => `${item.cargo} en ${item.empresa} (${item.integrante}, ${item.periodo})`).join('; ')}.`,
        ].join('\n');
      })
      .catch((error) => {
        sitioEnCache = null;
        throw error;
      });
  }

  return sitioEnCache;
}

let catalogoEnCache = { texto: '', vence: 0 };

async function resumenCatalogo() {
  if (Date.now() < catalogoEnCache.vence) return catalogoEnCache.texto;

  try {
    const medicamentos = await leerMedicamentos(pool);
    const lineas = medicamentos.map((medicamento) => {
      const descripcion = medicamento.descripcion ? ` (${medicamento.descripcion})` : '';
      return `${medicamento.id} | ${medicamento.nombre}${descripcion} | ${medicamento.categoria} | ${formatoPesos.format(
        medicamento.precioCaja
      )} por caja de ${medicamento.unidadesPorCaja} | ${disponibilidad(medicamento.cajas)}`;
    });

    const texto =
      lineas.length > 0
        ? `Catálogo actual (código | producto | categoría | precio | disponibilidad):\n${lineas.join('\n')}`
        : 'El catálogo está vacío en este momento.';

    catalogoEnCache = { texto, vence: Date.now() + LIMITES.vigenciaCatalogoMs };
    return texto;
  } catch {
    // Sin MySQL el chat sigue funcionando; solo no conoce el inventario
    return 'Catálogo no disponible en este momento (la base de datos no responde). Si preguntan por productos, sugiere consultar más tarde o usar el formulario de contacto.';
  }
}

async function construirContexto() {
  const [sitio, catalogo] = await Promise.all([resumenSitio(), resumenCatalogo()]);
  return `${sitio}\n\n${catalogo}`;
}

module.exports = { construirContexto };
