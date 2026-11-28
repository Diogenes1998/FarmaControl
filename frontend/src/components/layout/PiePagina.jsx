import { useNavegacion } from '../../hooks/useNavegacion.js'
import { CLAVES_PUBLICAS, VISTAS } from '../../data/vistas.js'
import { NEGOCIO } from '../../data/sitio.js'
import RedesSociales from '../ui/RedesSociales.jsx'

// Footer con información de resumen: qué es FarmaControl, secciones y contacto
function PiePagina({ alExportarRespaldo }) {
  const { irA } = useNavegacion()
  const anioActual = new Date().getFullYear()

  return (
    <footer className="border-t border-sky-100 bg-white print:hidden">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 text-sm text-gray-600 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <p className="flex items-center gap-2 text-base font-bold text-farma-azul">
            <span aria-hidden="true">💊</span> {NEGOCIO.nombre}
          </p>
          <p className="mt-2 max-w-sm">{NEGOCIO.descripcion}</p>
        </div>

        <nav aria-label="Secciones del sitio">
          <p className="font-semibold text-gray-800">Secciones</p>
          <ul className="mt-2 space-y-1.5">
            {CLAVES_PUBLICAS.map((clave) => (
              <li key={clave}>
                <button
                  type="button"
                  onClick={() => irA(clave)}
                  className="text-gray-600 underline-offset-2 hover:text-farma-azul hover:underline"
                >
                  {VISTAS[clave].etiqueta}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="font-semibold text-gray-800">Contacto</p>
          <ul className="mt-2 space-y-1.5">
            <li>📍 {NEGOCIO.ciudad}</li>
            <li>🕘 {NEGOCIO.horario}</li>
            <li>
              ✉️{' '}
              <a href={`mailto:${NEGOCIO.correo}`} className="hover:text-farma-azul hover:underline">
                {NEGOCIO.correo}
              </a>
            </li>
            <li>📞 {NEGOCIO.telefono}</li>
          </ul>
          <RedesSociales redes={NEGOCIO.redes} compacto className="mt-3" />
        </div>
      </div>

      <div className="border-t border-sky-50">
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-2 px-4 py-4 text-sm text-gray-500 sm:flex-row sm:justify-between">
          <span>© {anioActual} FarmaControl · Proyecto final · Desarrollo de Apps asistido con IA</span>

          {/* Copia de los datos para auditoría: discreta, fuera del flujo principal */}
          {alExportarRespaldo && (
            <button
              type="button"
              onClick={alExportarRespaldo}
              title="Descarga inventario, actas y lotes en un archivo JSON. El respaldo oficial se hace desde MySQL."
              className="text-xs text-gray-400 underline-offset-2 hover:text-farma-azul hover:underline"
            >
              Exportar copia de los datos (JSON)
            </button>
          )}
        </div>
      </div>
    </footer>
  )
}

export default PiePagina
