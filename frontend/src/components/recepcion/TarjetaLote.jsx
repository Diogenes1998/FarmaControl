import { useState } from 'react'

import BadgeEstadoLote from './BadgeEstadoLote.jsx'
import ListaCausales from './ListaCausales.jsx'
import CampoFormulario from '../ui/CampoFormulario.jsx'
import {
  CLASE_BOTON_PELIGRO,
  CLASE_BOTON_PRIMARIO,
  CLASE_BOTON_SECUNDARIO,
  claseControl,
} from '../ui/estilosFormulario.js'
import { POLITICA_RECEPCION, TIPOS_DISPOSICION } from '../../data/recepcion.js'
import {
  calcularVidaUtilMeses,
  formatearFechaHora,
  formatearVidaUtil,
} from '../../utils/recepcion/fechas.js'
import {
  disposicionesPermitidas,
  validarDisposicion,
  validarLiberacion,
  validarRechazo,
} from '../../utils/recepcion/lotes.js'

// Texto de ayuda de cada acción
const ACCIONES = {
  liberar: {
    titulo: 'Liberar de cuarentena',
    campoTexto: 'soporte',
    etiquetaTexto: 'Soporte que levanta la cuarentena',
    ayudaTexto: 'Ej: Consulta INVIMA vigente del 03/11/2026; descarga del datalogger en rango',
  },
  rechazar: {
    titulo: 'Rechazar el lote',
    campoTexto: 'motivo',
    etiquetaTexto: 'Motivo del rechazo',
    ayudaTexto: 'Ej: El proveedor no entregó compromiso de canje',
  },
  disponer: {
    titulo: 'Registrar disposición final',
    campoTexto: 'soporte',
    etiquetaTexto: 'No. del documento soporte',
    ayudaTexto: '',
  },
}

function TarjetaLote({ lote, medicamentos, alLiberar, alRechazar, alDisponer }) {
  const [accion, setAccion] = useState(null) // null | 'liberar' | 'rechazar' | 'disponer'
  const [datos, setDatos] = useState({})
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)

  const vidaUtilHoy = lote.sinVencimiento ? null : calcularVidaUtilMeses(lote.vencimiento)
  const proximoAVencer =
    lote.estado === 'disponible' &&
    vidaUtilHoy !== null &&
    vidaUtilHoy < POLITICA_RECEPCION.alertaVencimientoMeses
  const opcionesDisposicion = disposicionesPermitidas(lote)

  function abrir(nuevaAccion) {
    setAccion(nuevaAccion)
    setErrores({})
    setDatos(nuevaAccion === 'disponer' ? { tipo: opcionesDisposicion[0].valor } : {})
  }

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setDatos((anteriores) => ({ ...anteriores, [name]: value }))
  }

  async function confirmar(evento) {
    evento.preventDefault()

    const validaciones = {
      liberar: () => validarLiberacion(lote, datos, { medicamentos }),
      rechazar: () => validarRechazo(lote, datos),
      disponer: () => validarDisposicion(lote, datos),
    }
    const nuevosErrores = validaciones[accion]()
    setErrores(nuevosErrores)

    if (Object.keys(nuevosErrores).length > 0) return

    // El servidor vuelve a validar; el formulario solo se cierra si la acción se guardó
    const manejadores = { liberar: alLiberar, rechazar: alRechazar, disponer: alDisponer }
    setEnviando(true)
    const exito = await manejadores[accion](lote.id, datos)
    setEnviando(false)

    if (exito) setAccion(null)
  }

  const configuracion = accion ? ACCIONES[accion] : null
  const tipoDisposicion = TIPOS_DISPOSICION.find((tipo) => tipo.valor === lote.disposicion?.tipo)

  return (
    <li
      className={`rounded-xl border bg-white p-4 ${
        lote.reporteSanitario && lote.estado !== 'cerrado' ? 'border-red-400' : 'border-gray-200'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-mono text-xs text-gray-400">
            {lote.id} · acta {lote.actaId}
          </p>
          <h3 className="font-semibold text-gray-800">
            {lote.nombreProducto} {lote.requiereCadenaFrio && <span title="Cadena de frío">❄️</span>}
          </h3>
          <p className="text-sm text-gray-500">{lote.presentacion}</p>
        </div>
        <BadgeEstadoLote estado={lote.estado} />
      </div>

      {lote.reporteSanitario && lote.estado !== 'cerrado' && (
        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          ⚠️ Sospecha de falsificación: retener bajo custodia, no devolver al proveedor y reportar
          al INVIMA y a la Secretaría de Salud.
        </p>
      )}

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-gray-500">Lote</dt>
          <dd className="font-mono font-medium">{lote.lote}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Vencimiento</dt>
          <dd className="font-medium">
            {lote.sinVencimiento ? 'No aplica' : lote.vencimiento}
            {vidaUtilHoy !== null && (
              <span
                className={`block text-xs ${
                  vidaUtilHoy <= 0 ? 'font-semibold text-red-700' : proximoAVencer ? 'font-semibold text-orange-700' : 'text-gray-500'
                }`}
              >
                {vidaUtilHoy <= 0 ? 'Vencido: retirar' : `Quedan ${formatearVidaUtil(vidaUtilHoy)}`}
              </span>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Cajas</dt>
          <dd className="font-medium">{lote.cajas}</dd>
        </div>
        <div>
          <dt className="text-xs text-gray-500">Registro sanitario</dt>
          <dd className="font-medium break-words">{lote.registroSanitario}</dd>
        </div>
      </dl>

      {lote.estado === 'cerrado' && lote.disposicion && (
        <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
          {tipoDisposicion?.etiqueta} · {tipoDisposicion?.soporte}: <strong>{lote.disposicion.soporte}</strong>
        </p>
      )}

      {lote.causales.length > 0 && (
        <details className="mt-3 rounded-lg bg-gray-50 px-3 py-2" open={lote.estado !== 'disponible' && lote.estado !== 'cerrado'}>
          <summary className="cursor-pointer text-sm font-medium text-gray-700">
            Causales del dictamen de recepción
          </summary>
          <div className="mt-2">
            <ListaCausales causales={lote.causales} />
          </div>
        </details>
      )}

      <details className="mt-2 px-3">
        <summary className="cursor-pointer text-sm text-gray-500">
          Trazabilidad ({lote.historial.length})
        </summary>
        <ol className="mt-2 space-y-2 border-l-2 border-sky-200 pl-3">
          {lote.historial.map((entrada, indice) => (
            <li key={indice} className="text-sm">
              <p className="font-medium text-gray-800">{entrada.accion}</p>
              <p className="text-gray-600">{entrada.detalle}</p>
              <p className="text-xs text-gray-400">
                {formatearFechaHora(entrada.fecha)} · {entrada.responsable}
              </p>
            </li>
          ))}
        </ol>
      </details>

      {/* Acciones según el estado */}
      {accion === null && (lote.estado === 'cuarentena' || lote.estado === 'rechazado') && (
        <div className="mt-3 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-3">
          {lote.estado === 'cuarentena' && (
            <>
              <button type="button" onClick={() => abrir('rechazar')} className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                Rechazar
              </button>
              <button type="button" onClick={() => abrir('liberar')} className={CLASE_BOTON_PRIMARIO}>
                Liberar
              </button>
            </>
          )}
          {lote.estado === 'rechazado' && (
            <button type="button" onClick={() => abrir('disponer')} className={CLASE_BOTON_PRIMARIO}>
              Registrar disposición final
            </button>
          )}
        </div>
      )}

      {configuracion && (
        <form onSubmit={confirmar} noValidate className="mt-3 space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">
          <h4 className="text-sm font-semibold text-gray-800">{configuracion.titulo}</h4>

          {errores.general && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
              {errores.general}
            </p>
          )}

          {accion === 'disponer' && (
            <CampoFormulario etiqueta="Tipo de disposición" htmlFor={`${lote.id}-tipo`} error={errores.tipo}>
              <select
                id={`${lote.id}-tipo`}
                name="tipo"
                value={datos.tipo ?? ''}
                onChange={manejarCambio}
                className={claseControl(errores.tipo)}
              >
                {opcionesDisposicion.map((tipo) => (
                  <option key={tipo.valor} value={tipo.valor}>
                    {tipo.etiqueta}
                  </option>
                ))}
              </select>
            </CampoFormulario>
          )}

          <CampoFormulario
            etiqueta={
              accion === 'disponer'
                ? TIPOS_DISPOSICION.find((tipo) => tipo.valor === datos.tipo)?.soporte ?? configuracion.etiquetaTexto
                : configuracion.etiquetaTexto
            }
            htmlFor={`${lote.id}-${configuracion.campoTexto}`}
            error={errores[configuracion.campoTexto]}
            ayuda={configuracion.ayudaTexto}
          >
            <input
              id={`${lote.id}-${configuracion.campoTexto}`}
              name={configuracion.campoTexto}
              value={datos[configuracion.campoTexto] ?? ''}
              onChange={manejarCambio}
              autoFocus
              className={claseControl(errores[configuracion.campoTexto])}
            />
          </CampoFormulario>

          <CampoFormulario etiqueta="Responsable" htmlFor={`${lote.id}-responsable`} error={errores.responsable}>
            <input
              id={`${lote.id}-responsable`}
              name="responsable"
              value={datos.responsable ?? ''}
              onChange={manejarCambio}
              className={claseControl(errores.responsable)}
            />
          </CampoFormulario>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAccion(null)} className={CLASE_BOTON_SECUNDARIO}>
              Cancelar
            </button>
            <button
              type="submit"
              disabled={enviando}
              className={accion === 'rechazar' ? CLASE_BOTON_PELIGRO : CLASE_BOTON_PRIMARIO}
            >
              {enviando ? 'Guardando…' : 'Confirmar'}
            </button>
          </div>
        </form>
      )}
    </li>
  )
}

export default TarjetaLote
