import EncabezadoVista from '../ui/EncabezadoVista.jsx'
import Carrusel from './Carrusel.jsx'
import { useNavegacion } from '../../hooks/useNavegacion.js'
import {
  PROPUESTA_CARRUSEL,
  PROPUESTA_COMPARACION,
  PROPUESTA_PUBLICO,
} from '../../data/sitio.js'

// Vista 5: propuesta de valor (2 secciones abiertas + footer global)
function VistaPropuesta() {
  const { irA } = useNavegacion()

  return (
    <div className="space-y-8">
      <EncabezadoVista
        etiqueta="Por qué FarmaControl"
        titulo="Propuesta de valor"
        descripcion="Menos papel, menos productos vencidos y más tiempo para atender: así ayuda FarmaControl a una droguería."
      />

      {/* Sección principal abierta: carrusel de información */}
      <section aria-labelledby="titulo-principal" className="space-y-4">
        <div>
          <h3 id="titulo-principal" className="text-xl font-bold text-gray-800">
            Control de punta a punta
          </h3>
          <p className="text-sm text-gray-500">Cinco razones para pasar del cuaderno a FarmaControl.</p>
        </div>
        <Carrusel diapositivas={PROPUESTA_CARRUSEL} />
      </section>

      {/* Sección secundaria abierta: antes / después y público */}
      <section aria-labelledby="titulo-secundaria" className="space-y-5">
        <div>
          <h3 id="titulo-secundaria" className="text-xl font-bold text-gray-800">
            Antes y con FarmaControl
          </h3>
          <p className="text-sm text-gray-500">El cambio en el día a día del mostrador.</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white">
          <div className="grid grid-cols-2 bg-sky-50 text-xs font-semibold uppercase tracking-wide text-gray-600">
            <p className="px-4 py-3">😓 Antes</p>
            <p className="border-l border-sky-100 px-4 py-3 text-farma-azul">✨ Con FarmaControl</p>
          </div>
          <ul>
            {PROPUESTA_COMPARACION.map((fila) => (
              <li key={fila.antes} className="grid grid-cols-2 border-t border-sky-50 text-sm">
                <p className="px-4 py-3 text-gray-500 line-through decoration-red-300">{fila.antes}</p>
                <p className="border-l border-sky-50 px-4 py-3 font-medium text-gray-800">
                  <span className="mr-1 text-farma-verde" aria-hidden="true">
                    ✔
                  </span>
                  {fila.ahora}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {PROPUESTA_PUBLICO.map((publico) => (
            <li key={publico.titulo} className="rounded-2xl border border-sky-100 bg-white p-5">
              <span className="text-3xl" aria-hidden="true">
                {publico.icono}
              </span>
              <h4 className="mt-2 font-semibold text-gray-800">{publico.titulo}</h4>
              <p className="text-sm text-gray-600">{publico.texto}</p>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-start gap-4 rounded-2xl bg-farma-azul p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-bold">¿Quieres FarmaControl en tu droguería?</p>
            <p className="text-sm text-sky-100">Pregúntale al asistente o déjanos tus datos.</p>
          </div>
          <button
            type="button"
            onClick={() => irA('contacto')}
            className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-farma-azul hover:bg-sky-50"
          >
            Ir a contacto →
          </button>
        </div>
      </section>
    </div>
  )
}

export default VistaPropuesta
