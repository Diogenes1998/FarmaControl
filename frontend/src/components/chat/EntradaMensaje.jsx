import { useState } from 'react'

import { MAXIMO_CARACTERES_MENSAJE } from '../../data/constantes.js'
import { CLASE_BOTON_PRIMARIO } from '../ui/estilosFormulario.js'

// Caja para escribir: Enter envía, Shift + Enter hace un salto de línea
function EntradaMensaje({ enviando, alEnviar, alEscribir }) {
  const [texto, setTexto] = useState('')
  const vacio = texto.trim() === ''

  async function enviar() {
    if (vacio || enviando) {
      if (vacio) alEnviar('') // muestra el aviso de mensaje vacío
      return
    }

    const mensaje = texto
    setTexto('') // se limpia de inmediato; si falla, el mensaje queda en la conversación
    await alEnviar(mensaje)
  }

  function manejarEnvio(evento) {
    evento.preventDefault()
    enviar()
  }

  function manejarTecla(evento) {
    if (evento.key === 'Enter' && !evento.shiftKey && !evento.nativeEvent.isComposing) {
      evento.preventDefault()
      enviar()
    }
  }

  function manejarCambio(evento) {
    setTexto(evento.target.value)
    alEscribir()
  }

  const restantes = MAXIMO_CARACTERES_MENSAJE - texto.length

  return (
    <form onSubmit={manejarEnvio} className="border-t border-sky-100 bg-white p-3">
      <label htmlFor="chat-mensaje" className="sr-only">
        Escribe tu pregunta para el asistente
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id="chat-mensaje"
          rows={2}
          value={texto}
          onChange={manejarCambio}
          onKeyDown={manejarTecla}
          maxLength={MAXIMO_CARACTERES_MENSAJE}
          placeholder="Escribe tu pregunta… (Enter para enviar)"
          className="max-h-40 min-h-11 flex-1 resize-y rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-farma-azul"
        />
        <button
          type="submit"
          disabled={enviando || vacio}
          className={`${CLASE_BOTON_PRIMARIO} h-11 shrink-0`}
          aria-label="Enviar mensaje"
        >
          {enviando ? '…' : 'Enviar ➤'}
        </button>
      </div>
      <p className={`mt-1 text-right text-[11px] ${restantes < 50 ? 'text-orange-600' : 'text-gray-400'}`}>
        {texto.length}/{MAXIMO_CARACTERES_MENSAJE}
      </p>
    </form>
  )
}

export default EntradaMensaje
