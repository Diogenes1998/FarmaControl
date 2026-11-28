import { useEffect, useRef } from 'react'

import { CLAVES_INTERNAS, CLAVES_PUBLICAS, VISTAS } from '../../data/vistas.js'

// Navbar: primero las 5 vistas públicas del sitio y, separado, el sistema
// interno de la droguería (Recepción técnica → Inventario → Lotes)
function BotonSeccion({ clave, activa, alCambiarVista, pendientes }) {
  const seccion = VISTAS[clave]

  return (
    <li className="shrink-0">
      <button
        type="button"
        onClick={() => alCambiarVista(clave)}
        aria-current={activa ? 'page' : undefined}
        className={`flex items-center gap-1.5 border-b-2 px-2.5 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
          activa
            ? 'border-farma-azul text-farma-azul'
            : 'border-transparent text-gray-500 hover:text-gray-800'
        }`}
      >
        <span aria-hidden="true">{seccion.icono}</span>
        {seccion.etiqueta}
        {clave === 'lotes' && pendientes > 0 && (
          <span
            className="rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-white"
            aria-label={`${pendientes} pendientes`}
          >
            {pendientes}
          </span>
        )}
      </button>
    </li>
  )
}

function NavegacionPrincipal({ vista, alCambiarVista, pendientes }) {
  const lista = useRef(null)

  // En celulares el menú se desplaza de lado: se deja visible la sección activa
  useEffect(() => {
    lista.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [vista])

  return (
    <nav aria-label="Secciones" className="bg-white border-b border-sky-100 print:hidden">
      <div className="max-w-7xl mx-auto px-4">
        <ul ref={lista} className="flex items-center gap-1 overflow-x-auto">
          {CLAVES_PUBLICAS.map((clave) => (
            <BotonSeccion
              key={clave}
              clave={clave}
              activa={vista === clave}
              alCambiarVista={alCambiarVista}
              pendientes={pendientes}
            />
          ))}

          {/* Separador entre el sitio público y el sistema interno */}
          <li className="mx-1.5 h-6 w-px shrink-0 bg-sky-200" title="Sistema interno de la droguería">
            <span className="sr-only">Sistema interno:</span>
          </li>

          {CLAVES_INTERNAS.map((clave) => (
            <BotonSeccion
              key={clave}
              clave={clave}
              activa={vista === clave}
              alCambiarVista={alCambiarVista}
              pendientes={pendientes}
            />
          ))}
        </ul>
      </div>
    </nav>
  )
}

export default NavegacionPrincipal
