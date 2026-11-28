const ESTILOS_NIVEL = {
  rechazo: { icono: '⛔', clases: 'text-red-800', etiqueta: 'Rechazo' },
  cuarentena: { icono: '⏸️', clases: 'text-amber-800', etiqueta: 'Cuarentena' },
  advertencia: { icono: 'ℹ️', clases: 'text-sky-800', etiqueta: 'Observación' },
}

// Muestra los motivos del dictamen, primero los más graves
const ORDEN_NIVELES = ['rechazo', 'cuarentena', 'advertencia']

function ListaCausales({ causales, mensajeVacio = 'Sin novedades: cumple todos los criterios.' }) {
  if (causales.length === 0) {
    return <p className="text-sm text-emerald-700">{mensajeVacio}</p>
  }

  const ordenadas = [...causales].sort(
    (a, b) => ORDEN_NIVELES.indexOf(a.nivel) - ORDEN_NIVELES.indexOf(b.nivel)
  )

  return (
    <ul className="space-y-1.5">
      {ordenadas.map((causal, indice) => {
        const estilo = ESTILOS_NIVEL[causal.nivel]

        return (
          <li key={indice} className={`flex gap-2 text-sm ${estilo.clases}`}>
            <span aria-hidden="true">{estilo.icono}</span>
            <span>
              <span className="sr-only">{estilo.etiqueta}: </span>
              {causal.texto}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default ListaCausales
