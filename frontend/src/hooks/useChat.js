import { useContext } from 'react'

import { ChatContext } from '../context/contextos.js'

// Acceso a la conversación con la IA: const { mensajes, enviar, enviando } = useChat()
export function useChat() {
  const contexto = useContext(ChatContext)

  if (!contexto) {
    throw new Error('useChat debe usarse dentro de <ProveedorChat>.')
  }

  return contexto
}
