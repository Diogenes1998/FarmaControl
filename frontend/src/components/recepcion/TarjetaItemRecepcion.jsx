import { useState } from 'react'

import BadgeDictamen from './BadgeDictamen.jsx'
import ListaCausales from './ListaCausales.jsx'
import { ESTADOS_REGISTRO } from '../../data/recepcion.js'
import { formatearVidaUtil } from '../../utils/recepcion/fechas.js'

function etiquetaEstadoRegistro(valor) {
  return ESTADOS_REGISTRO.find((estado) => estado.valor === valor)?.etiqueta ?? '—'
}

function TarjetaItemRecepcion({
  item,
  nombreProducto,
  evaluacion,
  preliminar = false,
  deshabilitado = false,
  alEditar,
  alQuitar,
}) {
  const [confirmandoQuitar, setConfirmandoQuitar] = useState(false)
  const editable = typeof alEditar === 'function'

  return (
    <li className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-xs text-gray-400">{item.id}</p>
          <h4 className="font-semibold text-gray-800">
            {nombreProducto}
            {item.nuevoMedicamento && (
              <span className="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-xs font-medium text-farma-azul">
                Nuevo
              </span>
            )}
            {item.requiereCadenaFrio && (
              <span className="ml-2 text-xs" title="Requiere cadena de frío">
                ❄️
              </span>
            )}
          </h4>
          <p className="text-sm text-gray-500">{item.presentacion}</p>
        </div>
        <BadgeDictamen dictamen={evaluacion.dictamen} preliminar={preliminar} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-gray-500">Lote</dt>
          <dd className="font-mono font-medium">{item.lote}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Vencimiento</dt>
          <dd className="font-medium">
            {item.sinVencimiento ? 'No aplica' : item.vencimiento}{' '}
            <span className="block text-xs text-gray-500">
              {formatearVidaUtil(evaluacion.vidaUtilMeses)}
            </span>
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">OC / Factura / Recibido</dt>
          <dd className="font-medium tabular-nums">
            {item.cantidadOrdenCompra} / {item.cantidadFacturada} / {item.cantidadRecibida}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Registro sanitario</dt>
          <dd className="font-medium break-words">
            {item.registroSanitario}
            <span className="block text-xs text-gray-500">
              {etiquetaEstadoRegistro(item.estadoRegistro)}
            </span>
          </dd>
        </div>
      </dl>

      <div className="mt-3 border-t border-gray-100 pt-3">
        <ListaCausales causales={evaluacion.causales} />
      </div>

      {editable && (
        <div className="mt-3 flex justify-end gap-2">
          {confirmandoQuitar ? (
            <>
              <span className="self-center text-xs font-medium text-red-700">¿Quitar del acta?</span>
              <button
                type="button"
                onClick={() => alQuitar(item.id)}
                className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmandoQuitar(false)}
                autoFocus
                className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700"
              >
                No
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => alEditar(item.id)}
                disabled={deshabilitado}
                className="rounded-md border border-farma-azul px-3 py-1.5 text-xs font-semibold text-farma-azul hover:bg-sky-50 disabled:opacity-50"
              >
                Editar
              </button>
              <button
                type="button"
                onClick={() => setConfirmandoQuitar(true)}
                disabled={deshabilitado}
                className="rounded-md border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                Quitar
              </button>
            </>
          )}
        </div>
      )}
    </li>
  )
}

export default TarjetaItemRecepcion
