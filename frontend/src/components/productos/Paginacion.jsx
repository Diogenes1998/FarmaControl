// Paginador: Anterior · 1 2 3 · Siguiente
function Paginacion({ pagina, paginas, alCambiar }) {
  if (paginas <= 1) return null

  const numeros = Array.from({ length: paginas }, (_, indice) => indice + 1)
  const claseFlecha =
    'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <nav aria-label="Paginación del catálogo" className="flex flex-wrap items-center justify-center gap-2 pt-2">
      <button
        type="button"
        onClick={() => alCambiar(pagina - 1)}
        disabled={pagina === 1}
        className={claseFlecha}
      >
        ← Anterior
      </button>

      <ul className="flex flex-wrap gap-1">
        {numeros.map((numero) => {
          const actual = numero === pagina
          return (
            <li key={numero}>
              <button
                type="button"
                onClick={() => alCambiar(numero)}
                aria-current={actual ? 'page' : undefined}
                aria-label={`Página ${numero}`}
                className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition-colors ${
                  actual
                    ? 'bg-farma-azul text-white'
                    : 'border border-gray-300 bg-white text-gray-700 hover:bg-sky-50'
                }`}
              >
                {numero}
              </button>
            </li>
          )
        })}
      </ul>

      <button
        type="button"
        onClick={() => alCambiar(pagina + 1)}
        disabled={pagina === paginas}
        className={claseFlecha}
      >
        Siguiente →
      </button>
    </nav>
  )
}

export default Paginacion
