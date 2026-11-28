import { ESTADOS_LOTE } from '../../data/recepcion.js'

function BadgeEstadoLote({ estado }) {
  const { etiqueta, icono, clases } = ESTADOS_LOTE[estado]

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${clases}`}
    >
      <span aria-hidden="true">{icono}</span>
      {etiqueta}
    </span>
  )
}

export default BadgeEstadoLote
