// ============================================================
// CLIENTE DE LA API DE GOOGLE GEMINI (Google AI Studio)
// Usa fetch nativo de Node (sin librerías extra). La API key viaja en un
// encabezado desde el SERVIDOR: el navegador nunca la ve.
//
// Documentación: https://ai.google.dev/api/generate-content
// ============================================================
const { ErrorHttp } = require('../../middleware/errores');
const { LIMITES, leerConfiguracion } = require('./configuracionIA');

// Traduce los errores de Google a mensajes útiles (sin exponer la API key)
function errorDeGemini(estado, detalle) {
  const texto = String(detalle ?? '');

  if (estado === 400 && /api key/i.test(texto)) {
    return new ErrorHttp(502, 'La API key de Gemini no es válida. Revisa GEMINI_API_KEY en el archivo .env.');
  }
  if (estado === 401 || estado === 403) {
    return new ErrorHttp(502, 'Google rechazó la API key de Gemini (sin permiso). Revisa GEMINI_API_KEY en el archivo .env.');
  }
  if (estado === 404) {
    return new ErrorHttp(502, 'El modelo configurado no existe o fue retirado. Cambia GEMINI_MODEL en el archivo .env.');
  }
  if (estado === 429) {
    return new ErrorHttp(429, 'Se alcanzó el límite de uso gratuito de Gemini. Espera un minuto e inténtalo de nuevo.');
  }
  if (estado >= 500) {
    return new ErrorHttp(503, 'El servicio de Gemini no está disponible en este momento. Inténtalo más tarde.');
  }
  return new ErrorHttp(502, `Gemini no pudo procesar la solicitud (${estado}).`);
}

/**
 * Envía la conversación a Gemini y devuelve el texto de la respuesta.
 * @param {string} promptSistema instrucciones + contexto
 * @param {Array} contents historial en formato Gemini [{ role, parts: [{ text }] }]
 * @returns {Promise<{ texto: string, modelo: string, uso: object }>}
 */
async function generarRespuesta(promptSistema, contents) {
  const { apiKey, modelo, maxTokensRespuesta, urlBase } = leerConfiguracion();

  if (!apiKey) {
    throw new ErrorHttp(503, 'El asistente no está configurado: falta GEMINI_API_KEY en el archivo .env del servidor.');
  }

  let respuesta;

  try {
    respuesta = await fetch(`${urlBase}/models/${encodeURIComponent(modelo)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: promptSistema }] },
        contents,
        // Tope de tokens de salida (Token optimization). La temperatura se deja
        // en el valor por defecto, como recomienda Google para Gemini 3.x.
        generationConfig: { maxOutputTokens: maxTokensRespuesta },
      }),
      signal: AbortSignal.timeout(LIMITES.esperaMaximaMs),
    });
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new ErrorHttp(504, 'Gemini tardó demasiado en responder. Inténtalo de nuevo.');
    }
    throw new ErrorHttp(503, 'No hay conexión con la API de Gemini. Verifica tu conexión a internet.');
  }

  const datos = await respuesta.json().catch(() => null);

  if (!respuesta.ok) {
    console.error(`[Gemini] ${respuesta.status}: ${datos?.error?.message ?? 'sin detalle'}`);
    throw errorDeGemini(respuesta.status, datos?.error?.message);
  }

  if (datos?.promptFeedback?.blockReason) {
    throw new ErrorHttp(422, 'El mensaje fue bloqueado por los filtros de seguridad del modelo. Reformula tu pregunta.');
  }

  const candidato = datos?.candidates?.[0];
  // Se ignoran las partes de razonamiento interno ("thought"): solo se muestra la respuesta
  const texto = (candidato?.content?.parts ?? [])
    .filter((parte) => typeof parte.text === 'string' && !parte.thought)
    .map((parte) => parte.text)
    .join('')
    .trim();

  if (!texto) {
    const motivo = candidato?.finishReason;
    if (motivo === 'MAX_TOKENS') {
      throw new ErrorHttp(502, 'La respuesta superó el límite de tokens. Haz una pregunta más concreta o aumenta GEMINI_MAX_TOKENS.');
    }
    if (motivo === 'SAFETY') {
      throw new ErrorHttp(422, 'El modelo no respondió por sus filtros de seguridad. Reformula tu pregunta.');
    }
    throw new ErrorHttp(502, 'El modelo no devolvió una respuesta. Inténtalo de nuevo.');
  }

  const uso = datos.usageMetadata ?? {};

  return {
    texto,
    modelo: datos.modelVersion ?? modelo,
    uso: {
      entrada: uso.promptTokenCount ?? null,
      salida: uso.candidatesTokenCount ?? null,
      total: uso.totalTokenCount ?? null,
    },
    recortada: candidato?.finishReason === 'MAX_TOKENS',
  };
}

module.exports = { generarRespuesta };
