import { describe, it, expect } from 'vitest'

import { analizarMensaje, dividirNegritas } from './formatoMensaje.js'
import { interpretarHistorial } from './almacenamientoChat.js'

describe('formato de las respuestas de la IA', () => {
  it('convierte **texto** en negrita', () => {
    expect(dividirNegritas('Hay **Acetaminofén** disponible')).toEqual([
      { texto: 'Hay ', negrita: false },
      { texto: 'Acetaminofén', negrita: true },
      { texto: ' disponible', negrita: false },
    ])
  })

  it('agrupa viñetas en una lista y el resto en párrafos', () => {
    const bloques = analizarMensaje('Tenemos:\n- Loratadina\n- Ibuprofeno\n\n¿Algo más?')
    expect(bloques.map((bloque) => bloque.tipo)).toEqual(['parrafo', 'lista', 'parrafo'])
    expect(bloques[1].lineas).toHaveLength(2)
  })
})

describe('historial guardado en localStorage', () => {
  it('recupera solo mensajes válidos', () => {
    const texto = JSON.stringify({
      version: 1,
      mensajes: [
        { id: 'a', rol: 'usuario', texto: 'Hola', fecha: '2026-11-07T10:00:00Z' },
        { id: 'b', rol: 'sistema', texto: 'intruso' },
        { id: 'c', rol: 'asistente', texto: '   ' },
      ],
    })
    expect(interpretarHistorial(texto)).toHaveLength(1)
  })

  it('devuelve [] si el contenido está dañado', () => {
    expect(interpretarHistorial('{no es json')).toEqual([])
  })
})
