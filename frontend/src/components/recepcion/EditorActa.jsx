import { useState } from 'react'

import TarjetaSeccion from '../ui/TarjetaSeccion.jsx'
import EncabezadoActa from './EncabezadoActa.jsx'
import FormularioItemRecepcion from './FormularioItemRecepcion.jsx'
import TarjetaItemRecepcion from './TarjetaItemRecepcion.jsx'
import {
  CLASE_BOTON_PELIGRO,
  CLASE_BOTON_PRIMARIO,
  CLASE_BOTON_SECUNDARIO,
} from '../ui/estilosFormulario.js'
import {
  guardarItemEnActa,
  obtenerFechaReferencia,
  quitarItemDeActa,
  validarCierreActa,
} from '../../utils/recepcion/actas.js'
import { evaluarItem, resumirDictamenes } from '../../utils/recepcion/evaluacion.js'
import { obtenerNombreProducto } from '../../utils/recepcion/items.js'
import { validarEncabezadoActa } from '../../utils/recepcion/validacionRecepcion.js'
import { pluralizar } from '../../utils/texto.js'

function EditorActa({ acta, medicamentos, alActualizar, alEliminar, alCerrar }) {
  // null = sin formulario abierto · 'nuevo' = agregando · id = editando ese ítem
  const [itemEnEdicion, setItemEnEdicion] = useState(null)
  const [mostrarErrores, setMostrarErrores] = useState(false)
  const [confirmacion, setConfirmacion] = useState(null) // null | 'cerrar' | 'eliminar'
  const [procesando, setProcesando] = useState(false)

  const fechaReferencia = obtenerFechaReferencia(acta)
  const erroresEncabezado = mostrarErrores ? validarEncabezadoActa(acta) : {}

  // Dictamen preliminar de cada ítem (se recalcula si cambia la fecha de recepción)
  const itemsEvaluados = acta.items.map((item) => ({
    item,
    evaluacion: evaluarItem(item, { fechaReferencia }),
  }))
  const resumen = resumirDictamenes(itemsEvaluados.map(({ evaluacion }) => evaluacion))
  const problemasCierre = validarCierreActa(acta, medicamentos)
  const cajasAprobadas = itemsEvaluados
    .filter(({ evaluacion }) => evaluacion.dictamen === 'aprobado')
    .reduce((suma, { item }) => suma + item.cantidadRecibida, 0)

  const itemInicial =
    itemEnEdicion && itemEnEdicion !== 'nuevo'
      ? acta.items.find((item) => item.id === itemEnEdicion) ?? null
      : null

  function guardarItem(item) {
    alActualizar(guardarItemEnActa(acta, item))
    setItemEnEdicion(null)
  }

  function quitarItem(itemId) {
    alActualizar(quitarItemDeActa(acta, itemId))
  }

  function solicitarCierre() {
    setMostrarErrores(true)
    setConfirmacion(problemasCierre.length === 0 ? 'cerrar' : null)
  }

  // Cerrar y eliminar esperan la respuesta del servidor; el botón se bloquea mientras tanto
  async function ejecutar(accion) {
    setProcesando(true)
    const exito = await accion(acta.id)
    if (!exito) setProcesando(false)
  }

  return (
    <div className="space-y-6">
      <TarjetaSeccion
        titulo={`Acta ${acta.id}`}
        descripcion="Borrador · los cambios se guardan automáticamente en el servidor"
        icono="📋"
      >
        <EncabezadoActa acta={acta} errores={erroresEncabezado} alCambiar={alActualizar} />
      </TarjetaSeccion>

      <TarjetaSeccion
        titulo="Productos recibidos"
        descripcion={`${pluralizar(acta.items.length, 'ítem', 'ítems')} · dictamen calculado en tiempo real`}
        icono="💊"
        acciones={
          itemEnEdicion === null && (
            <button type="button" onClick={() => setItemEnEdicion('nuevo')} className={CLASE_BOTON_PRIMARIO}>
              + Agregar producto
            </button>
          )
        }
      >
        <div className="space-y-4">
          {itemEnEdicion !== null && (
            <FormularioItemRecepcion
              key={itemEnEdicion}
              medicamentos={medicamentos}
              itemInicial={itemInicial}
              fechaReferencia={fechaReferencia}
              alGuardar={guardarItem}
              alCancelar={() => setItemEnEdicion(null)}
            />
          )}

          {acta.items.length === 0 && itemEnEdicion === null ? (
            <p className="py-6 text-center text-sm text-gray-500">
              Aún no hay productos. Usa “Agregar producto” por cada lote recibido.
            </p>
          ) : (
            <ul className="space-y-3">
              {itemsEvaluados.map(({ item, evaluacion }) => (
                <TarjetaItemRecepcion
                  key={item.id}
                  item={item}
                  nombreProducto={obtenerNombreProducto(item, medicamentos)}
                  evaluacion={evaluacion}
                  preliminar
                  deshabilitado={itemEnEdicion !== null}
                  alEditar={setItemEnEdicion}
                  alQuitar={quitarItem}
                />
              ))}
            </ul>
          )}
        </div>
      </TarjetaSeccion>

      <TarjetaSeccion titulo="Cierre del acta" icono="🔒">
        <div className="space-y-4">
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-emerald-50 p-3">
              <dt className="text-xs text-emerald-800">Aprobados</dt>
              <dd className="text-2xl font-bold text-emerald-700">{resumen.aprobado}</dd>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <dt className="text-xs text-amber-800">Cuarentena</dt>
              <dd className="text-2xl font-bold text-amber-700">{resumen.cuarentena}</dd>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <dt className="text-xs text-red-800">Rechazados</dt>
              <dd className="text-2xl font-bold text-red-700">{resumen.rechazado}</dd>
            </div>
          </dl>

          {mostrarErrores && problemasCierre.length > 0 && (
            <ul role="alert" className="space-y-1 rounded-lg bg-red-50 p-3 text-sm text-red-800">
              {problemasCierre.map((problema) => (
                <li key={problema}>• {problema}</li>
              ))}
            </ul>
          )}

          {confirmacion === 'cerrar' && (
            <div role="group" aria-label="Confirmar cierre del acta" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Al cerrar el acta:</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                <li>
                  {pluralizar(cajasAprobadas, 'caja aprobada se suma', 'cajas aprobadas se suman')} al inventario.
                </li>
                <li>
                  {pluralizar(
                    resumen.cuarentena + resumen.rechazado,
                    'lote queda bloqueado',
                    'lotes quedan bloqueados'
                  )}{' '}
                  (no disponibles para dispensar) en “Lotes y no conformes”.
                </li>
                <li>El acta ya no podrá modificarse.</li>
              </ul>
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmacion(null)} autoFocus className={CLASE_BOTON_SECUNDARIO}>
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => ejecutar(alCerrar)}
                  disabled={procesando}
                  className={CLASE_BOTON_PRIMARIO}
                >
                  {procesando ? 'Cerrando…' : 'Sí, cerrar el acta'}
                </button>
              </div>
            </div>
          )}

          {confirmacion === 'eliminar' && (
            <div role="group" aria-label="Confirmar eliminación del borrador" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <p>¿Eliminar el borrador {acta.id} y sus {pluralizar(acta.items.length, 'ítem', 'ítems')}?</p>
              <div className="mt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmacion(null)} autoFocus className={CLASE_BOTON_SECUNDARIO}>
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => ejecutar(alEliminar)}
                  disabled={procesando}
                  className={CLASE_BOTON_PELIGRO}
                >
                  Sí, eliminar
                </button>
              </div>
            </div>
          )}

          {confirmacion === null && (
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setConfirmacion('eliminar')}
                className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Eliminar borrador
              </button>
              <button
                type="button"
                onClick={solicitarCierre}
                disabled={itemEnEdicion !== null}
                className={CLASE_BOTON_PRIMARIO}
              >
                Cerrar acta y aplicar dictámenes
              </button>
            </div>
          )}
        </div>
      </TarjetaSeccion>
    </div>
  )
}

export default EditorActa
