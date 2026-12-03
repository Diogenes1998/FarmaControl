import TextoFormateado from './TextoFormateado.jsx'

const formatoHora = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit' })

function horaDe(fecha) {
  const valor = new Date(fecha)
  return Number.isNaN(valor.getTime()) ? '' : formatoHora.format(valor)
}

// Un mensaje de la conversación: usuario a la derecha (azul), asistente a la izquierda
function BurbujaMensaje({ mensaje }) {
  const esUsuario = mensaje.rol === 'usuario'

  return (
    <li className={`flex gap-2 motion-safe:animate-subir ${esUsuario ? 'justify-end' : 'justify-start'}`}>
      {!esUsuario && (
        <span
          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-base"
          aria-hidden="true"
        >
          🤖
        </span>
      )}

      <div className={`max-w-[85%] ${esUsuario ? 'items-end' : 'items-start'} flex flex-col`}>
        <div
          className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
            esUsuario
              ? 'rounded-br-md bg-farma-azul text-white'
              : 'rounded-bl-md border border-sky-100 bg-white text-gray-800'
          }`}
        >
          <span className="sr-only">{esUsuario ? 'Tú dijiste:' : 'Farmi respondió:'}</span>
          {esUsuario ? <p className="whitespace-pre-wrap">{mensaje.texto}</p> : <TextoFormateado texto={mensaje.texto} />}
        </div>
        <span className="mt-1 px-1 text-[11px] text-gray-400">
          {esUsuario ? 'Tú' : 'Farmi'} · {horaDe(mensaje.fecha)}
        </span>
      </div>
    </li>
  )
}

export default BurbujaMensaje
