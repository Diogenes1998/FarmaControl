import { useState } from 'react'

import TarjetaSeccion from '../ui/TarjetaSeccion.jsx'
import EditorActa from './EditorActa.jsx'
import ActaCerrada from './ActaCerrada.jsx'
import { CLASE_BOTON_PRIMARIO } from '../ui/estilosFormulario.js'
import { formatearFechaHora } from '../../utils/recepcion/fechas.js'
import { pluralizar } from '../../utils/texto.js'

const PASOS = [
  ['📝', 'Datos generales', 'Proveedor, orden de compra, factura y responsables.'],
  ['🔍', 'Un ítem por lote', 'Registro sanitario, vencimiento, cadena de frío e inspección física.'],
  ['⚖️', 'Dictamen automático', 'Aprobado, cuarentena o rechazado, con sus causales.'],
  ['🔒', 'Cierre', 'Lo aprobado entra al inventario con su lote, vencimiento e INVIMA; lo demás queda bloqueado.'],
]

function VistaRecepcion({ actas, medicamentos, alCrearActa, alActualizarActa, alEliminarActa, alCerrarActa }) {
  // Las actas más recientes primero
  const actasOrdenadas = [...actas].sort((a, b) =>
    b.id.localeCompare(a.id, 'es', { numeric: true })
  )

  const [idSeleccionada, setIdSeleccionada] = useState(
    () => actasOrdenadas.find((acta) => acta.estado === 'borrador')?.id ?? actasOrdenadas[0]?.id ?? null
  )

  const actaSeleccionada = actas.find((acta) => acta.id === idSeleccionada) ?? null

  // El servidor asigna el consecutivo: se espera su respuesta
  async function nuevaActa() {
    const id = await alCrearActa()
    if (id) setIdSeleccionada(id)
  }

  async function eliminar(id) {
    const exito = await alEliminarActa(id)
    if (exito) setIdSeleccionada(null)
    return exito
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[18rem_1fr]">
      {/* Historial de actas */}
      <aside className="print:hidden">
        <TarjetaSeccion titulo="Actas de recepción" descripcion={pluralizar(actas.length, 'acta', 'actas')} icono="🗂️">
          <button type="button" onClick={nuevaActa} className={`${CLASE_BOTON_PRIMARIO} w-full`}>
            + Nueva acta de recepción
          </button>

          {actasOrdenadas.length > 0 && (
            <ul className="mt-4 max-h-[60vh] space-y-2 overflow-y-auto">
              {actasOrdenadas.map((acta) => {
                const seleccionada = acta.id === idSeleccionada

                return (
                  <li key={acta.id}>
                    <button
                      type="button"
                      onClick={() => setIdSeleccionada(acta.id)}
                      aria-current={seleccionada ? 'true' : undefined}
                      className={`w-full rounded-lg border px-3 py-2 text-left text-sm ${
                        seleccionada ? 'border-farma-azul bg-sky-50' : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-gray-800">{acta.id}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            acta.estado === 'borrador' ? 'bg-gray-100 text-gray-700' : 'bg-sky-100 text-farma-azul'
                          }`}
                        >
                          {acta.estado === 'borrador' ? 'Borrador' : 'Cerrada'}
                        </span>
                      </span>
                      <span className="block truncate text-gray-600">{acta.proveedor || 'Sin proveedor'}</span>
                      <span className="block text-xs text-gray-400">
                        {formatearFechaHora(acta.fechaRecepcion)}
                        {acta.resumen &&
                          ` · ✅${acta.resumen.aprobado} ⏸️${acta.resumen.cuarentena} ⛔${acta.resumen.rechazado}`}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </TarjetaSeccion>
      </aside>

      {/* Acta seleccionada */}
      <div className="min-w-0">
        {actaSeleccionada === null && (
          <TarjetaSeccion titulo="Recepción técnica" descripcion="Cómo funciona" icono="📋">
            <ol className="grid gap-3 sm:grid-cols-2">
              {PASOS.map(([icono, titulo, texto], indice) => (
                <li key={titulo} className="rounded-xl bg-sky-50 p-4">
                  <p className="text-2xl" aria-hidden="true">{icono}</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {indice + 1}. {titulo}
                  </p>
                  <p className="text-sm text-gray-600">{texto}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-gray-500">
              Crea una acta nueva o selecciona una del historial.
            </p>
          </TarjetaSeccion>
        )}

        {actaSeleccionada?.estado === 'borrador' && (
          <EditorActa
            key={actaSeleccionada.id}
            acta={actaSeleccionada}
            medicamentos={medicamentos}
            alActualizar={alActualizarActa}
            alEliminar={eliminar}
            alCerrar={alCerrarActa}
          />
        )}

        {actaSeleccionada?.estado === 'cerrada' && <ActaCerrada acta={actaSeleccionada} />}
      </div>
    </div>
  )
}

export default VistaRecepcion
