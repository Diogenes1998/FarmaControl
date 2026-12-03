import { useCallback, useEffect, useMemo, useState } from 'react'

import { ChatContext } from './contextos.js'
import { api, mensajeDeError } from '../servicios/api.js'
import { MAXIMO_CARACTERES_MENSAJE, MENSAJES_ENVIADOS_A_LA_IA } from '../data/constantes.js'
import {
  borrarHistorialGuardado,
  cargarHistorial,
  crearMensaje,
  guardarHistorial,
} from '../utils/almacenamientoChat.js'

// Solo viajan los últimos mensajes y de cada uno solo { rol, texto } (Token optimization)
function prepararEnvio(historial) {
  return historial.slice(-MENSAJES_ENVIADOS_A_LA_IA).map(({ rol, texto }) => ({ rol, texto }))
}

function ProveedorChat({ children }) {
  // Inicialización perezosa: el historial se lee de localStorage una sola vez
  const [mensajes, setMensajes] = useState(cargarHistorial)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [ultimoUso, setUltimoUso] = useState(null)
  const [estadoIA, setEstadoIA] = useState({ cargando: true, configurado: false, modelo: '' })

  // Guardado automático del historial cada vez que cambia
  useEffect(() => {
    guardarHistorial(mensajes)
  }, [mensajes])

  // Al montar: pregunta al servidor si la IA está configurada y qué modelo usa
  useEffect(() => {
    let cancelado = false

    api
      .obtener('/chat/estado')
      .then((datos) => {
        if (!cancelado) setEstadoIA({ cargando: false, configurado: datos.configurado, modelo: datos.modelo })
      })
      .catch(() => {
        if (!cancelado) setEstadoIA({ cargando: false, configurado: false, modelo: '', sinServidor: true })
      })

    return () => {
      cancelado = true
    }
  }, [])

  // Pide la respuesta del modelo para un historial que termina en una pregunta
  const solicitarRespuesta = useCallback(async (historial) => {
    setEnviando(true)
    setError(null)

    try {
      const datos = await api.crear('/chat', { mensajes: prepararEnvio(historial) })
      setMensajes((anteriores) => [...anteriores, crearMensaje('asistente', datos.respuesta)])
      setUltimoUso({ ...datos.uso, modelo: datos.modelo, mensajesEnviados: datos.mensajesEnviados })
    } catch (errorRecibido) {
      setError(mensajeDeError(errorRecibido))
    } finally {
      setEnviando(false)
    }
  }, [])

  const enviar = useCallback(
    async (texto) => {
      const limpio = String(texto ?? '').trim()

      if (limpio === '') {
        setError('Escribe una pregunta antes de enviar.')
        return false
      }
      if (limpio.length > MAXIMO_CARACTERES_MENSAJE) {
        setError(`El mensaje admite máximo ${MAXIMO_CARACTERES_MENSAJE} caracteres.`)
        return false
      }
      if (enviando) return false

      const historial = [...mensajes, crearMensaje('usuario', limpio)]
      setMensajes(historial)
      await solicitarRespuesta(historial)
      return true
    },
    [enviando, mensajes, solicitarRespuesta]
  )

  // Si la última petición falló, vuelve a pedir la respuesta a la misma pregunta
  const reintentar = useCallback(() => {
    if (enviando || mensajes.at(-1)?.rol !== 'usuario') return
    solicitarRespuesta(mensajes)
  }, [enviando, mensajes, solicitarRespuesta])

  const borrarConversacion = useCallback(() => {
    setMensajes([])
    setError(null)
    setUltimoUso(null)
    borrarHistorialGuardado()
  }, [])

  const limpiarError = useCallback(() => setError(null), [])

  const valor = useMemo(
    () => ({
      mensajes,
      enviando,
      error,
      ultimoUso,
      estadoIA,
      puedeReintentar: !enviando && Boolean(error) && mensajes.at(-1)?.rol === 'usuario',
      enviar,
      reintentar,
      borrarConversacion,
      limpiarError,
    }),
    [mensajes, enviando, error, ultimoUso, estadoIA, enviar, reintentar, borrarConversacion, limpiarError]
  )

  return <ChatContext.Provider value={valor}>{children}</ChatContext.Provider>
}

export default ProveedorChat
