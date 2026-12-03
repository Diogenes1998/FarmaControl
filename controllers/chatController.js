// ============================================================
// CHAT CON IA
// Flujo: React → POST /api/chat → este controlador → Gemini → React
// ============================================================
const { construirContexto } = require('../servicios/ia/contexto');
const { construirPromptSistema } = require('../servicios/ia/promptSistema');
const { prepararHistorial } = require('../servicios/ia/historial');
const { generarRespuesta } = require('../servicios/ia/gemini');
const { LIMITES, leerConfiguracion } = require('../servicios/ia/configuracionIA');

// GET /api/chat/estado → ¿está configurada la IA? (nunca devuelve la API key)
function estado(req, res) {
  const { apiKey, modelo } = leerConfiguracion();

  res.json({
    configurado: apiKey !== '',
    modelo,
    limites: {
      caracteresPorMensaje: LIMITES.caracteresPorMensaje,
      mensajesEnHistorial: LIMITES.mensajesEnHistorial,
    },
  });
}

// POST /api/chat  { mensajes: [{ rol: 'usuario' | 'asistente', texto }] }
async function conversar(req, res) {
  // 1. Validar y recortar el historial (ventana de los últimos mensajes)
  const { contents } = prepararHistorial(req.body?.mensajes);

  // 2. Armar el prompt de sistema con el contexto resumido
  const contexto = await construirContexto();
  const promptSistema = construirPromptSistema(contexto);

  // 3. Consultar el modelo y responder al navegador
  const resultado = await generarRespuesta(promptSistema, contents);

  res.json({
    respuesta: resultado.texto,
    modelo: resultado.modelo,
    uso: resultado.uso,
    recortada: resultado.recortada,
    mensajesEnviados: contents.length,
  });
}

module.exports = { estado, conversar };
