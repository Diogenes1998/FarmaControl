import EncabezadoVista from '../ui/EncabezadoVista.jsx'
import TarjetaSeccion from '../ui/TarjetaSeccion.jsx'
import TarjetaTecnologia from './TarjetaTecnologia.jsx'
import LineaTiempo from './LineaTiempo.jsx'
import { STACK } from '../../data/sitio.js'
import { ESTUDIOS, EXPERIENCIAS, HERRAMIENTAS_IA } from '../../data/equipo.js'

// Vista 3: stack tecnológico, herramientas de IA, estudios y experiencia laboral
function VistaStack() {
  return (
    <div className="space-y-6">
      <EncabezadoVista
        etiqueta="Cómo lo construimos"
        titulo="Stack tecnológico y estudios"
        descripcion="Las tecnologías con las que está hecho FarmaControl, las herramientas de inteligencia artificial que usamos y la formación y experiencia del equipo."
      />

      <TarjetaSeccion titulo="Stack implementado" descripcion="Del navegador a la base de datos" icono="🧱">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STACK.map((tecnologia) => (
            <TarjetaTecnologia
              key={tecnologia.nombre}
              nombre={tecnologia.nombre}
              imagen={tecnologia.imagen}
              etiqueta={tecnologia.categoria}
              descripcion={tecnologia.descripcion}
            />
          ))}
        </ul>
      </TarjetaSeccion>

      <TarjetaSeccion
        titulo="Herramientas de IA utilizadas"
        descripcion="En el producto y en el proceso de desarrollo"
        icono="🤖"
      >
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HERRAMIENTAS_IA.map((herramienta) => (
            <TarjetaTecnologia
              key={herramienta.nombre}
              nombre={herramienta.nombre}
              imagen={herramienta.imagen}
              etiqueta="Inteligencia artificial"
              descripcion={herramienta.uso}
            />
          ))}
        </ul>
      </TarjetaSeccion>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <TarjetaSeccion titulo="Estudios y certificaciones" icono="🎓">
          <ul className="space-y-3">
            {ESTUDIOS.map((estudio) => (
              <li key={estudio.titulo} className="rounded-xl border border-sky-100 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-farma-azul">
                    {estudio.tipo}
                  </span>
                  <span className="text-xs text-gray-500">{estudio.periodo}</span>
                </div>
                <h3 className="mt-2 font-semibold text-gray-800">{estudio.titulo}</h3>
                <p className="text-sm text-gray-600">{estudio.institucion}</p>
              </li>
            ))}
          </ul>
        </TarjetaSeccion>

        <TarjetaSeccion titulo="Experiencia laboral" descripcion="Trayectoria del equipo" icono="💼">
          <LineaTiempo experiencias={EXPERIENCIAS} />
        </TarjetaSeccion>
      </div>
    </div>
  )
}

export default VistaStack
