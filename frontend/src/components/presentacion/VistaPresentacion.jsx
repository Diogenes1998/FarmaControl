import TarjetaSeccion from '../ui/TarjetaSeccion.jsx'
import RedesSociales from '../ui/RedesSociales.jsx'
import TarjetaIntegrante from './TarjetaIntegrante.jsx'
import { useNavegacion } from '../../hooks/useNavegacion.js'
import { BIOGRAFIA, NEGOCIO, SERVICIOS } from '../../data/sitio.js'
import { INTEGRANTES } from '../../data/equipo.js'

// Vista 1: Presentación y biografía
function VistaPresentacion() {
  const { irA } = useNavegacion()

  return (
    <div className="space-y-6">
      {/* Banner de presentación */}
      <section
        aria-labelledby="titulo-inicio"
        className="overflow-hidden rounded-3xl bg-linear-to-br from-farma-azul via-sky-700 to-farma-azul-oscuro text-white shadow-md"
      >
        <div className="grid items-center gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1.15fr_1fr] lg:py-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-100">
              <span aria-hidden="true">⚕️</span> Sistema web para droguerías
            </p>
            <h2 id="titulo-inicio" className="mt-4 text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              {NEGOCIO.eslogan}
            </h2>
            <p className="mt-4 max-w-xl text-base text-sky-100 sm:text-lg">{NEGOCIO.descripcion}</p>

            {/* Botones de llamado a la acción (CTA) */}
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => irA('productos')}
                className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-farma-azul shadow-sm transition hover:-translate-y-0.5 hover:bg-sky-50 focus-visible:outline-white"
              >
                💊 Ver productos
              </button>
              <button
                type="button"
                onClick={() => irA('contacto')}
                className="rounded-xl border border-white/60 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10 focus-visible:outline-white"
              >
                💬 Contáctanos
              </button>
            </div>

            <RedesSociales redes={NEGOCIO.redes} claro className="mt-6" />
          </div>

          <img
            src={NEGOCIO.imagen}
            alt="Ilustración de una droguería con estantes de medicamentos y un acta de recepción aprobada"
            className="mx-auto w-full max-w-md drop-shadow-xl"
            width="480"
            height="360"
          />
        </div>
      </section>

      {/* Perfil: el equipo detrás del proyecto */}
      <TarjetaSeccion
        titulo="¿Quiénes somos?"
        descripcion="El equipo que diseñó y desarrolló FarmaControl"
        icono="👩‍💻"
      >
        <div className="grid gap-4 md:grid-cols-2">
          {INTEGRANTES.map((integrante) => (
            <TarjetaIntegrante key={integrante.id} integrante={integrante} />
          ))}
        </div>
      </TarjetaSeccion>

      {/* Biografía del proyecto (mínimo 3 elementos) */}
      <TarjetaSeccion titulo="Nuestra historia" descripcion="Cómo nació FarmaControl y hacia dónde va" icono="📖">
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {BIOGRAFIA.map((hito, indice) => (
            <li key={hito.titulo} className="relative rounded-2xl border border-sky-100 bg-sky-50/50 p-5">
              <div className="flex items-center justify-between">
                <span className="text-3xl" aria-hidden="true">
                  {hito.icono}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-farma-azul ring-1 ring-sky-100">
                  {indice + 1}. {hito.anio}
                </span>
              </div>
              <h3 className="mt-3 font-semibold text-gray-800">{hito.titulo}</h3>
              <p className="mt-1 text-sm text-gray-600">{hito.texto}</p>
            </li>
          ))}
        </ol>
      </TarjetaSeccion>

      {/* Qué ofrece */}
      <TarjetaSeccion
        titulo="Lo que hace FarmaControl"
        descripcion="Del pedido del distribuidor al mostrador"
        icono="🧭"
        acciones={
          <button
            type="button"
            onClick={() => irA('propuesta')}
            className="rounded-lg border border-farma-azul px-3 py-1.5 text-sm font-semibold text-farma-azul hover:bg-sky-50"
          >
            Ver propuesta de valor →
          </button>
        }
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {SERVICIOS.map((servicio) => (
            <li key={servicio} className="flex items-start gap-2 text-sm text-gray-700">
              <span className="mt-0.5 text-farma-verde" aria-hidden="true">
                ✔
              </span>
              {servicio}
            </li>
          ))}
        </ul>
      </TarjetaSeccion>
    </div>
  )
}

export default VistaPresentacion
