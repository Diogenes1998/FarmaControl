import { DICTAMENES } from '../../data/recepcion.js'

function BadgeDictamen({ dictamen, preliminar = false }) {
  const { etiqueta, icono, clases } = DICTAMENES[dictamen]

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${clases}`}
    >
      <span aria-hidden="true">{icono}</span>
      {etiqueta}
      {preliminar && <span className="font-normal">(preliminar)</span>}
    </span>
  )
}

export default BadgeDictamen
