// ============================================================
// REGLAS COMPARTIDAS ENTRE REACT Y EXPRESS
// El servidor usa EXACTAMENTE los mismos archivos de validación y dictamen
// que el frontend (frontend/src/utils/...). Así hay una sola fuente de verdad
// y nadie puede aprobar un lote alterando la petición desde el navegador.
//
// Esos archivos son módulos ES (import/export) y este proyecto usa CommonJS
// (require), por eso se cargan con import() dinámico, que funciona en ambos.
// ============================================================
const path = require('path');
const { pathToFileURL } = require('url');

const RAIZ_FRONTEND = path.join(__dirname, '..', 'frontend', 'src');

const MODULOS = [
  'utils/validaciones.js',
  'utils/texto.js',
  'utils/recepcion/actas.js',
  'utils/recepcion/evaluacion.js',
  'utils/recepcion/items.js',
  'utils/recepcion/lotes.js',
  'utils/recepcion/validacionRecepcion.js',
  'data/recepcion.js',
];

let reglasEnCache = null;

// Carga los módulos una sola vez y los reúne en un objeto
function cargarReglas() {
  if (!reglasEnCache) {
    reglasEnCache = Promise.all(
      MODULOS.map((archivo) => import(pathToFileURL(path.join(RAIZ_FRONTEND, archivo)).href))
    )
      .then((modulos) => Object.assign({}, ...modulos))
      .catch((error) => {
        reglasEnCache = null; // permite reintentar en la siguiente petición
        error.message = `No se pudieron cargar las reglas desde frontend/src: ${error.message}`;
        throw error;
      });
  }

  return reglasEnCache;
}

// Importa UN módulo de frontend/src (mismo mecanismo, con su propia caché).
// Lo usan el asistente con IA (datos del sitio) y el formulario de contacto.
const modulosSueltos = new Map();

function importarDesdeFrontend(archivo) {
  if (!modulosSueltos.has(archivo)) {
    const promesa = import(pathToFileURL(path.join(RAIZ_FRONTEND, archivo)).href).catch((error) => {
      modulosSueltos.delete(archivo);
      error.message = `No se pudo cargar frontend/src/${archivo}: ${error.message}`;
      throw error;
    });
    modulosSueltos.set(archivo, promesa);
  }

  return modulosSueltos.get(archivo);
}

module.exports = { cargarReglas, importarDesdeFrontend };
