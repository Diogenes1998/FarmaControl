// ============================================================
// FORMATO DE LAS RESPUESTAS DE LA IA
// Gemini responde con Markdown sencillo (**negrita** y listas con "-").
// En lugar de insertar HTML (riesgo de inyección), el texto se convierte
// en una estructura de datos que React dibuja de forma segura.
// ============================================================

const VINETA = /^\s*(?:[-*•]|\d+[.)])\s+/

// "Hola **mundo**" → [{ texto: 'Hola ', negrita: false }, { texto: 'mundo', negrita: true }]
export function dividirNegritas(linea) {
  return linea
    .split(/(\*\*[^*]+\*\*)/g)
    .filter((parte) => parte !== '')
    .map((parte) =>
      parte.startsWith('**') && parte.endsWith('**') && parte.length > 4
        ? { texto: parte.slice(2, -2), negrita: true }
        : { texto: parte, negrita: false }
    )
}

/**
 * Agrupa las líneas en bloques de párrafo o de lista.
 * @returns {Array<{ tipo: 'parrafo' | 'lista', lineas: Array }>}
 */
export function analizarMensaje(texto) {
  const bloques = []

  String(texto ?? '')
    .split('\n')
    .forEach((lineaOriginal) => {
      const linea = lineaOriginal.trimEnd()
      const ultimo = bloques.at(-1)

      if (linea.trim() === '') {
        bloques.push({ tipo: 'separador', lineas: [] })
        return
      }

      const esVineta = VINETA.test(linea)
      const tipo = esVineta ? 'lista' : 'parrafo'
      const contenido = dividirNegritas(esVineta ? linea.replace(VINETA, '') : linea.trim())

      if (ultimo && ultimo.tipo === tipo) {
        ultimo.lineas.push(contenido)
      } else {
        bloques.push({ tipo, lineas: [contenido] })
      }
    })

  return bloques.filter((bloque) => bloque.tipo !== 'separador')
}
