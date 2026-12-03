// ============================================================
// PREPARACIÓN DEL HISTORIAL QUE SE ENVÍA AL MODELO
// Valida lo que llega del navegador y lo reduce al mínimo útil:
//  1. Ventana deslizante: solo los últimos mensajes.
//  2. Recorte: las respuestas largas del asistente se acortan.
//  3. Limpieza: espacios repetidos fuera, mensajes vacíos fuera.
//  4. Sin repeticiones: mensajes consecutivos del mismo rol se unen
//     (pasa, por ejemplo, cuando el usuario reintenta tras un error).
// ============================================================
const { ErrorHttp } = require('../../middleware/errores');
const { LIMITES } = require('./configuracionIA');

const ROLES_GEMINI = { usuario: 'user', asistente: 'model' };

function limpiarTexto(texto) {
  return String(texto ?? '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function recortar(texto, maximo) {
  return texto.length > maximo ? `${texto.slice(0, maximo - 1)}…` : texto;
}

/**
 * Convierte [{ rol, texto }] del frontend en "contents" de Gemini.
 * Lanza ErrorHttp 400 si el formato no es válido.
 * @returns {{ contents: Array, ultimaPregunta: string }}
 */
function prepararHistorial(mensajes) {
  if (!Array.isArray(mensajes) || mensajes.length === 0) {
    throw new ErrorHttp(400, 'Envía al menos un mensaje.');
  }

  const validos = mensajes
    .filter((mensaje) => mensaje && ROLES_GEMINI[mensaje.rol] && typeof mensaje.texto === 'string')
    .map((mensaje) => ({ rol: mensaje.rol, texto: limpiarTexto(mensaje.texto) }))
    .filter((mensaje) => mensaje.texto !== '');

  const ultimo = validos.at(-1);

  if (!ultimo || ultimo.rol !== 'usuario') {
    throw new ErrorHttp(400, 'El último mensaje debe ser una pregunta del usuario.');
  }

  if (ultimo.texto.length > LIMITES.caracteresPorMensaje) {
    throw new ErrorHttp(400, `El mensaje supera los ${LIMITES.caracteresPorMensaje} caracteres.`);
  }

  // Ventana deslizante: los últimos N mensajes
  let ventana = validos.slice(-LIMITES.mensajesEnHistorial);

  // Gemini espera que la conversación empiece con el usuario
  while (ventana.length > 0 && ventana[0].rol !== 'usuario') {
    ventana = ventana.slice(1);
  }

  const contents = [];

  ventana.forEach(({ rol, texto }) => {
    const limite =
      rol === 'asistente' ? LIMITES.caracteresPorRespuestaPrevia : LIMITES.caracteresPorMensaje;
    const textoFinal = recortar(texto, limite);
    const anterior = contents.at(-1);

    if (anterior && anterior.role === ROLES_GEMINI[rol]) {
      // Une mensajes seguidos del mismo rol y descarta duplicados exactos
      if (anterior.parts[0].text !== textoFinal) anterior.parts[0].text += `\n${textoFinal}`;
    } else {
      contents.push({ role: ROLES_GEMINI[rol], parts: [{ text: textoFinal }] });
    }
  });

  return { contents, ultimaPregunta: ultimo.texto };
}

module.exports = { prepararHistorial, limpiarTexto };
