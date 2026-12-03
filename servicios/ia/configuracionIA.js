// ============================================================
// CONFIGURACIÓN DEL ASISTENTE CON IA
// Todos los límites de tokens y de tamaño están aquí, en un solo lugar,
// para poder explicarlos y ajustarlos fácilmente (Token optimization).
// ============================================================

const LIMITES = {
  // Historial: solo se envían al modelo los últimos N mensajes
  // (la conversación completa se guarda en el navegador con localStorage)
  mensajesEnHistorial: 10,
  // Tamaño máximo de un mensaje del usuario (caracteres)
  caracteresPorMensaje: 500,
  // Las respuestas anteriores del asistente se recortan al reenviarlas
  caracteresPorRespuestaPrevia: 600,
  // Tiempo máximo de espera de la API de Gemini
  esperaMaximaMs: 25000,
  // El resumen del catálogo se reutiliza durante este tiempo (no se consulta MySQL en cada mensaje)
  vigenciaCatalogoMs: 60 * 1000,
};

function leerConfiguracion() {
  return {
    apiKey: (process.env.GEMINI_API_KEY ?? '').trim(),
    modelo: (process.env.GEMINI_MODEL ?? '').trim() || 'gemini-3.5-flash-lite',
    // Incluye el razonamiento interno del modelo, por eso no se deja muy bajo
    maxTokensRespuesta: Number(process.env.GEMINI_MAX_TOKENS) || 1024,
    // Permite apuntar a otra URL (por ejemplo, un servidor simulado para pruebas)
    urlBase: (process.env.GEMINI_API_URL ?? '').trim() || 'https://generativelanguage.googleapis.com/v1beta',
  };
}

module.exports = { LIMITES, leerConfiguracion };
