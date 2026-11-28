// Timeline vertical de experiencias laborales (el PDF pide mínimo 3)
function LineaTiempo({ experiencias }) {
  return (
    <ol className="relative ml-3 border-l-2 border-sky-100">
      {experiencias.map((experiencia, indice) => (
        <li key={`${experiencia.cargo}-${experiencia.periodo}`} className="relative pb-6 pl-6 last:pb-0">
          <span
            className={`absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-white ${
              indice === experiencias.length - 1 ? 'bg-farma-verde' : 'bg-farma-azul'
            }`}
            aria-hidden="true"
          />
          <p className="text-xs font-semibold text-farma-azul">{experiencia.periodo}</p>
          <h3 className="mt-0.5 font-semibold text-gray-800">{experiencia.cargo}</h3>
          <p className="text-sm text-gray-600">
            {experiencia.empresa} · <span className="text-gray-500">{experiencia.integrante}</span>
          </p>
          <p className="mt-1 text-sm text-gray-600">{experiencia.descripcion}</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {experiencia.tecnologias.map((tecnologia) => (
              <li key={tecnologia} className="rounded-full bg-sky-50 px-2 py-0.5 text-xs text-farma-azul ring-1 ring-sky-100">
                {tecnologia}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

export default LineaTiempo
