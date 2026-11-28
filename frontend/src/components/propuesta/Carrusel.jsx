import { useEffect, useState } from 'react'

const INTERVALO_MS = 6000

/**
 * Carrusel de información: avanza solo cada 6 s, se pausa al pasar el
 * mouse o al enfocarlo con el teclado, y tiene flechas y puntos.
 * Con "reducir movimiento" activado en el sistema, no avanza solo.
 */
function Carrusel({ diapositivas }) {
  const [actual, setActual] = useState(0)
  const [pausado, setPausado] = useState(false)
  const total = diapositivas.length

  function irA(indice) {
    setActual((indice + total) % total)
  }

  // Ciclo de vida: el temporizador se crea al montar (o al reanudar) y se limpia al desmontar
  useEffect(() => {
    const reducirMovimiento = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (pausado || reducirMovimiento || total <= 1) return

    const temporizador = setInterval(() => {
      setActual((anterior) => (anterior + 1) % total)
    }, INTERVALO_MS)

    return () => clearInterval(temporizador)
  }, [pausado, total])

  function manejarTecla(evento) {
    if (evento.key === 'ArrowRight') irA(actual + 1)
    if (evento.key === 'ArrowLeft') irA(actual - 1)
  }

  const claseFlecha =
    'flex h-10 w-10 items-center justify-center rounded-full border border-sky-200 bg-white text-lg font-bold text-farma-azul shadow-sm hover:bg-sky-50'

  return (
    <div
      role="region"
      aria-roledescription="carrusel"
      aria-label="Beneficios de FarmaControl"
      tabIndex={0}
      onKeyDown={manejarTecla}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      className="rounded-2xl focus-visible:outline-offset-4"
    >
      <div className="overflow-hidden rounded-2xl">
        <ul
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${actual * 100}%)` }}
        >
          {diapositivas.map((diapositiva, indice) => (
            <li
              key={diapositiva.titulo}
              aria-roledescription="diapositiva"
              aria-label={`${indice + 1} de ${total}`}
              aria-hidden={indice !== actual}
              className="w-full shrink-0"
            >
              <article className="grid min-h-64 items-center gap-6 bg-linear-to-br from-sky-50 to-white p-6 ring-1 ring-sky-100 ring-inset sm:grid-cols-[auto_1fr] sm:p-10">
                <span
                  className="flex h-24 w-24 items-center justify-center rounded-3xl bg-white text-5xl shadow-sm ring-1 ring-sky-100"
                  aria-hidden="true"
                >
                  {diapositiva.icono}
                </span>
                <div>
                  <p className="inline-block rounded-full bg-farma-verde/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-farma-verde">
                    {diapositiva.dato}
                  </p>
                  <h4 className="mt-3 text-xl font-bold text-gray-800 sm:text-2xl">{diapositiva.titulo}</h4>
                  <p className="mt-2 max-w-2xl text-gray-600">{diapositiva.texto}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" onClick={() => irA(actual - 1)} className={claseFlecha} aria-label="Diapositiva anterior">
          ‹
        </button>

        <ul className="flex gap-2">
          {diapositivas.map((diapositiva, indice) => (
            <li key={diapositiva.titulo}>
              <button
                type="button"
                onClick={() => irA(indice)}
                aria-label={`Ir a: ${diapositiva.titulo}`}
                aria-current={indice === actual ? 'true' : undefined}
                className={`h-2.5 rounded-full transition-all ${
                  indice === actual ? 'w-8 bg-farma-azul' : 'w-2.5 bg-sky-200 hover:bg-sky-300'
                }`}
              />
            </li>
          ))}
        </ul>

        <button type="button" onClick={() => irA(actual + 1)} className={claseFlecha} aria-label="Diapositiva siguiente">
          ›
        </button>
      </div>
    </div>
  )
}

export default Carrusel
