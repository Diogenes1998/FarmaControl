import { useEffect, useRef, useState } from 'react'

import BurbujaMensaje from './BurbujaMensaje.jsx'
import EntradaMensaje from './EntradaMensaje.jsx'
import { useChat } from '../../hooks/useChat.js'
import { formatearNumero } from '../../utils/formatos.js'
import { pluralizar } from '../../utils/texto.js'

const SUGERENCIAS = [
  '¿Tienen acetaminofén disponible?',
  '¿Qué productos están agotados?',
  '¿Qué es la recepción técnica?',
  '¿Quiénes desarrollaron FarmaControl?',
]

// Indicador de "Farmi está escribiendo…" (tres puntos animados)
function IndicadorEscribiendo() {
  return (
    <li className="flex items-center gap-2" role="status">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 text-base" aria-hidden="true">
        🤖
      </span>
      <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-sky-100 bg-white px-4 py-3">
        {[0, 150, 300].map((retraso) => (
          <span
            key={retraso}
            className="h-2 w-2 rounded-full bg-farma-azul motion-safe:animate-bounce"
            style={{ animationDelay: `${retraso}ms` }}
          />
        ))}
        <span className="sr-only">Farmi está escribiendo…</span>
      </span>
    </li>
  )
}

function EstadoConexionIA({ estadoIA }) {
  if (estadoIA.cargando) {
    return <span className="text-xs text-sky-100">Verificando…</span>
  }

  if (!estadoIA.configurado) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-xs font-semibold text-amber-950">
        ⚠ {estadoIA.sinServidor ? 'Servidor no disponible' : 'IA sin configurar'}
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-farma-verde px-2.5 py-0.5 text-xs font-semibold text-white">
      <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
      Conectado · {estadoIA.modelo}
    </span>
  )
}

// Componente principal del chat: historial, envío, carga, errores y uso de tokens
function VentanaChat() {
  const {
    mensajes,
    enviando,
    error,
    ultimoUso,
    estadoIA,
    puedeReintentar,
    enviar,
    reintentar,
    borrarConversacion,
    limpiarError,
  } = useChat()
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
  const lista = useRef(null)

  // Cada vez que llega un mensaje (o empieza la espera), se baja hasta el final
  useEffect(() => {
    const elemento = lista.current
    if (elemento) elemento.scrollTo({ top: elemento.scrollHeight, behavior: 'smooth' })
  }, [mensajes, enviando, error])

  function borrar() {
    borrarConversacion()
    setConfirmarBorrado(false)
  }

  return (
    <section
      aria-labelledby="titulo-chat"
      className="flex h-[38rem] max-h-[80vh] flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 bg-farma-azul px-4 py-3 text-white">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-xl" aria-hidden="true">
            🤖
          </span>
          <div>
            <h3 id="titulo-chat" className="font-semibold leading-tight">
              Farmi · asistente virtual
            </h3>
            <EstadoConexionIA estadoIA={estadoIA} />
          </div>
        </div>

        {mensajes.length > 0 &&
          (confirmarBorrado ? (
            <span className="flex items-center gap-2 text-xs">
              ¿Borrar historial?
              <button type="button" onClick={borrar} className="rounded-md bg-white px-2 py-1 font-semibold text-red-700">
                Sí, borrar
              </button>
              <button
                type="button"
                onClick={() => setConfirmarBorrado(false)}
                className="rounded-md border border-white/50 px-2 py-1 font-semibold"
              >
                No
              </button>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmarBorrado(true)}
              className="rounded-lg border border-white/40 px-2.5 py-1 text-xs font-semibold hover:bg-white/10"
            >
              🗑 Borrar conversación
            </button>
          ))}
      </header>

      <div ref={lista} className="flex-1 overflow-y-auto bg-sky-50/50 px-4 py-4">
        {mensajes.length === 0 && !enviando ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <p className="text-4xl" aria-hidden="true">
              👋
            </p>
            <p className="mt-2 font-semibold text-gray-700">Hola, soy Farmi</p>
            <p className="max-w-sm text-sm text-gray-500">
              Pregúntame por productos, disponibilidad, precios o cómo funciona FarmaControl. Tu conversación
              se guarda en este navegador.
            </p>
            <ul className="mt-4 flex max-w-md flex-wrap justify-center gap-2">
              {SUGERENCIAS.map((sugerencia) => (
                <li key={sugerencia}>
                  <button
                    type="button"
                    onClick={() => enviar(sugerencia)}
                    className="rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-medium text-farma-azul hover:bg-sky-100"
                  >
                    {sugerencia}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ol className="space-y-4" aria-live="polite" aria-label="Historial de la conversación">
            {mensajes.map((mensaje) => (
              <BurbujaMensaje key={mensaje.id} mensaje={mensaje} />
            ))}
            {enviando && <IndicadorEscribiendo />}
          </ol>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            <span aria-hidden="true">⚠️</span>
            <span className="flex-1">{error}</span>
            {puedeReintentar && (
              <button type="button" onClick={reintentar} className="font-semibold underline-offset-2 hover:underline">
                Reintentar
              </button>
            )}
            <button type="button" onClick={limpiarError} className="text-xs font-medium hover:underline">
              Cerrar
            </button>
          </div>
        )}
      </div>

      {ultimoUso?.total != null && (
        <p className="border-t border-sky-50 bg-white px-4 pt-2 text-[11px] text-gray-400">
          Última respuesta: {formatearNumero(ultimoUso.total)} tokens (entrada {formatearNumero(ultimoUso.entrada)} ·
          salida {formatearNumero(ultimoUso.salida)}) ·{' '}
          {pluralizar(ultimoUso.mensajesEnviados, 'mensaje enviado', 'mensajes enviados')} como contexto
        </p>
      )}

      <EntradaMensaje enviando={enviando} alEnviar={enviar} alEscribir={error ? limpiarError : () => {}} />
    </section>
  )
}

export default VentanaChat
