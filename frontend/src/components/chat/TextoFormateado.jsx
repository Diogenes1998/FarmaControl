import { analizarMensaje } from '../../utils/formatoMensaje.js'

function Linea({ partes }) {
  return partes.map((parte, indice) =>
    parte.negrita ? (
      <strong key={indice} className="font-semibold">
        {parte.texto}
      </strong>
    ) : (
      <span key={indice}>{parte.texto}</span>
    )
  )
}

// Dibuja párrafos, listas y negritas sin usar dangerouslySetInnerHTML
function TextoFormateado({ texto }) {
  const bloques = analizarMensaje(texto)

  return (
    <div className="space-y-2">
      {bloques.map((bloque, indice) =>
        bloque.tipo === 'lista' ? (
          <ul key={indice} className="list-disc space-y-1 pl-5">
            {bloque.lineas.map((partes, posicion) => (
              <li key={posicion}>
                <Linea partes={partes} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={indice}>
            {bloque.lineas.map((partes, posicion) => (
              <span key={posicion}>
                {posicion > 0 && <br />}
                <Linea partes={partes} />
              </span>
            ))}
          </p>
        )
      )}
    </div>
  )
}

export default TextoFormateado
