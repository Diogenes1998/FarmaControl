import { useState } from 'react'

import CampoFormulario from '../ui/CampoFormulario.jsx'
import BadgeDictamen from './BadgeDictamen.jsx'
import ListaCausales from './ListaCausales.jsx'
import {
  CLASE_BOTON_PRIMARIO,
  CLASE_BOTON_SECUNDARIO,
  CLASE_FIELDSET,
  CLASE_LEGEND,
  claseControl,
  quitarFocoConRueda,
} from '../ui/estilosFormulario.js'
import { CATEGORIAS } from '../../data/constantes.js'
import {
  ASPECTOS_INSPECCION,
  ESTADOS_REGISTRO,
  MEDICAMENTO_NUEVO,
  OPCIONES_COINCIDENCIA,
  OPCIONES_CONCEPTO_TITULAR,
  OPCIONES_INDICADOR_CONGELACION,
  POLITICA_RECEPCION,
  RESULTADOS_INSPECCION,
  TIPOS_PRODUCTO,
} from '../../data/recepcion.js'
import { formatearPesos } from '../../utils/formatos.js'
import { evaluarItem } from '../../utils/recepcion/evaluacion.js'
import { calcularVidaUtilMeses, formatearVidaUtil } from '../../utils/recepcion/fechas.js'
import {
  crearValoresItemVacios,
  normalizarItem,
  valoresDesdeItem,
} from '../../utils/recepcion/items.js'
import { validarItemRecepcion } from '../../utils/recepcion/validacionRecepcion.js'

// Colores de cada opción de inspección cuando está seleccionada
const CLASES_RESULTADO = {
  conforme: 'border-emerald-500 bg-emerald-50 text-emerald-800',
  noConforme: 'border-red-500 bg-red-50 text-red-800',
  noAplica: 'border-gray-400 bg-gray-100 text-gray-700',
}

function FormularioItemRecepcion({
  medicamentos,
  itemInicial,
  fechaReferencia,
  alGuardar,
  alCancelar,
}) {
  const modoEdicion = itemInicial !== null

  const [valores, setValores] = useState(() =>
    modoEdicion ? valoresDesdeItem(itemInicial) : crearValoresItemVacios()
  )
  const [errores, setErrores] = useState({})

  const medicamentosOrdenados = [...medicamentos].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
  )

  // ---------- ESTADO DERIVADO ----------
  const esProductoNuevo = valores.medicamentoId === MEDICAMENTO_NUEVO
  const medicamentoSeleccionado =
    medicamentos.find((medicamento) => medicamento.id === valores.medicamentoId) ?? null
  const erroresActuales = validarItemRecepcion(valores, { medicamentos })
  const formularioCompleto = Object.keys(erroresActuales).length === 0

  // Dictamen preliminar en tiempo real (solo si los datos están completos)
  const evaluacion = formularioCompleto
    ? evaluarItem(normalizarItem(valores), { fechaReferencia })
    : null

  const vidaUtil =
    valores.sinVencimiento ? null : calcularVidaUtilMeses(valores.vencimiento, fechaReferencia)
  const vidaUtilInsuficiente =
    vidaUtil !== null && vidaUtil > 0 && vidaUtil < POLITICA_RECEPCION.vidaUtilMinimaMeses

  const temperatura = Number(valores.temperaturaLlegada)
  const temperaturaFueraDeRango =
    String(valores.temperaturaLlegada).trim() !== '' &&
    Number.isFinite(temperatura) &&
    (temperatura < POLITICA_RECEPCION.temperaturaMinima ||
      temperatura > POLITICA_RECEPCION.temperaturaMaxima)

  const diferenciaFactura =
    valores.cantidadRecibida !== '' && valores.cantidadFacturada !== ''
      ? Number(valores.cantidadRecibida) - Number(valores.cantidadFacturada)
      : 0

  // ---------- MANEJADORES ----------
  function manejarCambio(evento) {
    const { name, value, type, checked } = evento.target
    const valor = type === 'checkbox' ? checked : value

    if (name.startsWith('inspeccion_')) {
      const clave = name.replace('inspeccion_', '')
      setValores((anteriores) => ({
        ...anteriores,
        inspeccion: { ...anteriores.inspeccion, [clave]: valor },
      }))
    } else {
      setValores((anteriores) => ({ ...anteriores, [name]: valor }))
    }

    if (errores[name]) {
      setErrores((anteriores) => ({ ...anteriores, [name]: '' }))
    }
  }

  function manejarEnvio(evento) {
    evento.preventDefault()
    setErrores(erroresActuales)

    if (!formularioCompleto) {
      // Lleva el foco al primer campo con error
      const primerCampo = Object.keys(erroresActuales)[0]
      document.getElementsByName(primerCampo)[0]?.focus()
      return
    }

    alGuardar(normalizarItem(valores, itemInicial?.id ?? null))
  }

  // Atajo para las props comunes de un control
  function propsControl(nombre) {
    return {
      id: `item-${nombre}`,
      name: nombre,
      onChange: manejarCambio,
      'aria-invalid': Boolean(errores[nombre]),
      'aria-describedby': `item-${nombre}-mensaje`,
      className: claseControl(errores[nombre]),
    }
  }

  // ---------- INTERFAZ ----------
  return (
    <form
      onSubmit={manejarEnvio}
      noValidate
      className="rounded-2xl border-2 border-farma-azul/30 bg-sky-50/40 p-4 space-y-5"
      aria-labelledby="titulo-formulario-item"
    >
      <h3 id="titulo-formulario-item" className="text-base font-semibold text-gray-800">
        {modoEdicion ? `Editar ítem ${itemInicial.id}` : 'Agregar producto recibido'}
      </h3>

      {/* ===== 1. PRODUCTO ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>1. Producto</legend>

        <div className="grid gap-4 md:grid-cols-2">
          <CampoFormulario etiqueta="Medicamento" htmlFor="item-medicamentoId" error={errores.medicamentoId}>
            <select {...propsControl('medicamentoId')} value={valores.medicamentoId}>
              <option value="">Selecciona…</option>
              {medicamentosOrdenados.map((medicamento) => (
                <option key={medicamento.id} value={medicamento.id}>
                  {medicamento.nombre} ({medicamento.id})
                </option>
              ))}
              <option value={MEDICAMENTO_NUEVO}>➕ Producto nuevo (no está en el inventario)</option>
            </select>
          </CampoFormulario>

          <CampoFormulario etiqueta="Tipo de producto" htmlFor="item-tipoProducto" error={errores.tipoProducto}>
            <select {...propsControl('tipoProducto')} value={valores.tipoProducto}>
              {TIPOS_PRODUCTO.map((tipo) => (
                <option key={tipo.valor} value={tipo.valor}>
                  {tipo.etiqueta}
                </option>
              ))}
            </select>
          </CampoFormulario>
        </div>

        {medicamentoSeleccionado && (
          <p className="rounded-lg bg-white px-3 py-2 text-xs text-gray-600">
            En inventario: <strong>{medicamentoSeleccionado.cajas} cajas</strong> ·{' '}
            {medicamentoSeleccionado.unidadesPorCaja} und./caja ·{' '}
            {formatearPesos(medicamentoSeleccionado.precioCaja)} por caja. Si se aprueba, las
            cajas recibidas se suman a este producto con su lote, vencimiento e INVIMA.
          </p>
        )}

        {esProductoNuevo && (
          <div className="grid gap-4 rounded-lg bg-white p-3 md:grid-cols-2">
            <p className="md:col-span-2 text-xs text-gray-600">
              Se creará en el inventario, con su lote, vencimiento e INVIMA, solo cuando el
              lote sea aprobado o liberado de cuarentena.
            </p>
            <CampoFormulario
              etiqueta="Nombre (principio activo y concentración)"
              htmlFor="item-nuevoNombre"
              error={errores.nuevoNombre}
            >
              <input {...propsControl('nuevoNombre')} value={valores.nuevoNombre} placeholder="Ej: Insulina glargina 100 UI/mL" />
            </CampoFormulario>
            <CampoFormulario etiqueta="Categoría" htmlFor="item-nuevaCategoria" error={errores.nuevaCategoria}>
              <select {...propsControl('nuevaCategoria')} value={valores.nuevaCategoria}>
                <option value="">Selecciona…</option>
                {CATEGORIAS.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>
            </CampoFormulario>
            <CampoFormulario etiqueta="Unidades por caja" htmlFor="item-nuevasUnidadesPorCaja" error={errores.nuevasUnidadesPorCaja}>
              <input
                {...propsControl('nuevasUnidadesPorCaja')}
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                onWheel={quitarFocoConRueda}
                value={valores.nuevasUnidadesPorCaja}
              />
            </CampoFormulario>
            <CampoFormulario etiqueta="Precio por caja (COP)" htmlFor="item-nuevoPrecioCaja" error={errores.nuevoPrecioCaja}>
              <input
                {...propsControl('nuevoPrecioCaja')}
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                onWheel={quitarFocoConRueda}
                value={valores.nuevoPrecioCaja}
              />
            </CampoFormulario>
          </div>
        )}

        <CampoFormulario
          etiqueta="Presentación comercial"
          htmlFor="item-presentacion"
          error={errores.presentacion}
          ayuda="Tal como figura en el registro sanitario. Ej: Caja x 100 tabletas"
        >
          <input {...propsControl('presentacion')} value={valores.presentacion} maxLength={80} />
        </CampoFormulario>

        <label className="flex items-start gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            name="requiereCadenaFrio"
            checked={valores.requiereCadenaFrio}
            onChange={manejarCambio}
            className="mt-0.5 h-4 w-4 accent-farma-azul"
          />
          <span>
            <strong>Requiere cadena de frío</strong> (termolábil, {POLITICA_RECEPCION.temperaturaMinima} °C a{' '}
            {POLITICA_RECEPCION.temperaturaMaxima} °C)
          </span>
        </label>
      </fieldset>

      {/* ===== 2. CANTIDADES ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>2. Conciliación de cantidades (en cajas)</legend>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['cantidadOrdenCompra', 'Orden de compra'],
            ['cantidadFacturada', 'Factura'],
            ['cantidadRecibida', 'Recibido físicamente'],
          ].map(([nombre, etiqueta]) => (
            <CampoFormulario key={nombre} etiqueta={etiqueta} htmlFor={`item-${nombre}`} error={errores[nombre]}>
              <input
                {...propsControl(nombre)}
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                onWheel={quitarFocoConRueda}
                value={valores[nombre]}
              />
            </CampoFormulario>
          ))}
        </div>

        {diferenciaFactura !== 0 && (
          <p className={`text-sm ${diferenciaFactura > 0 ? 'text-amber-800' : 'text-sky-800'}`}>
            {diferenciaFactura > 0
              ? `Excedente de ${diferenciaFactura} frente a la factura.`
              : `Faltante de ${-diferenciaFactura} frente a la factura.`}
          </p>
        )}
      </fieldset>

      {/* ===== 3. REGISTRO SANITARIO ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>3. Registro sanitario INVIMA</legend>

        <div className="grid gap-4 md:grid-cols-3">
          <CampoFormulario etiqueta="Número" htmlFor="item-registroSanitario" error={errores.registroSanitario}>
            <input
              {...propsControl('registroSanitario')}
              value={valores.registroSanitario}
              placeholder="INVIMA 2023M-0001234"
              autoComplete="off"
            />
          </CampoFormulario>
          <CampoFormulario etiqueta="Titular" htmlFor="item-titular" error={errores.titular}>
            <input {...propsControl('titular')} value={valores.titular} />
          </CampoFormulario>
          <CampoFormulario etiqueta="Fabricante" htmlFor="item-fabricante" error={errores.fabricante}>
            <input {...propsControl('fabricante')} value={valores.fabricante} />
          </CampoFormulario>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <CampoFormulario
            etiqueta="Estado consultado"
            htmlFor="item-estadoRegistro"
            error={errores.estadoRegistro}
            ayuda="En la consulta de registros sanitarios del INVIMA"
          >
            <select {...propsControl('estadoRegistro')} value={valores.estadoRegistro}>
              <option value="">Selecciona…</option>
              {ESTADOS_REGISTRO.map((estado) => (
                <option key={estado.valor} value={estado.valor}>
                  {estado.etiqueta}
                </option>
              ))}
            </select>
          </CampoFormulario>
          <CampoFormulario
            etiqueta="¿Coincide con el producto?"
            htmlFor="item-coincidenciaRegistro"
            error={errores.coincidenciaRegistro}
            ayuda="Titular, principio activo, concentración, forma farmacéutica y fabricante"
          >
            <select {...propsControl('coincidenciaRegistro')} value={valores.coincidenciaRegistro}>
              <option value="">Selecciona…</option>
              {OPCIONES_COINCIDENCIA.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.etiqueta}
                </option>
              ))}
            </select>
          </CampoFormulario>
          <CampoFormulario
            etiqueta="Fecha de la consulta"
            htmlFor="item-fechaConsultaRegistro"
            error={errores.fechaConsultaRegistro}
          >
            <input {...propsControl('fechaConsultaRegistro')} type="date" value={valores.fechaConsultaRegistro} />
          </CampoFormulario>
        </div>
      </fieldset>

      {/* ===== 4. LOTE Y VENCIMIENTO ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>4. Lote y vencimiento</legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <CampoFormulario etiqueta="Lote" htmlFor="item-lote" error={errores.lote}>
            <input {...propsControl('lote')} value={valores.lote} maxLength={40} autoComplete="off" />
          </CampoFormulario>
          <CampoFormulario
            etiqueta="Fecha de vencimiento"
            htmlFor="item-vencimiento"
            error={errores.vencimiento}
            obligatorio={!valores.sinVencimiento}
            ayuda="Formato MM/AAAA, como en el empaque"
          >
            <input
              {...propsControl('vencimiento')}
              value={valores.sinVencimiento ? '' : valores.vencimiento}
              placeholder="06/2027"
              inputMode="numeric"
              maxLength={7}
              disabled={valores.sinVencimiento}
              autoComplete="off"
            />
          </CampoFormulario>
        </div>

        {valores.tipoProducto === 'dispositivoMedico' && (
          <label className="flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              name="sinVencimiento"
              checked={valores.sinVencimiento}
              onChange={manejarCambio}
              className="h-4 w-4 accent-farma-azul"
            />
            Dispositivo médico sin fecha de vencimiento
          </label>
        )}

        {vidaUtil !== null && (
          <p
            className={`text-sm font-medium ${
              vidaUtil <= 0
                ? 'text-red-700'
                : vidaUtilInsuficiente
                  ? 'text-amber-800'
                  : 'text-emerald-700'
            }`}
          >
            Vida útil a la fecha de recepción: {formatearVidaUtil(vidaUtil)} (política:{' '}
            {POLITICA_RECEPCION.vidaUtilMinimaMeses} meses o más)
          </p>
        )}
      </fieldset>

      {/* ===== 5. CADENA DE FRÍO ===== */}
      {valores.requiereCadenaFrio && (
        <fieldset className={`${CLASE_FIELDSET} border-sky-300 bg-sky-50`}>
          <legend className={CLASE_LEGEND}>5. Cadena de frío ❄️</legend>

          <div className="grid gap-4 md:grid-cols-3">
            <CampoFormulario
              etiqueta="Temperatura de llegada (°C)"
              htmlFor="item-temperaturaLlegada"
              error={errores.temperaturaLlegada}
              obligatorio={false}
              ayuda="Medida con termómetro o datalogger calibrado"
            >
              <input
                {...propsControl('temperaturaLlegada')}
                type="number"
                step="0.1"
                inputMode="decimal"
                onWheel={quitarFocoConRueda}
                value={valores.temperaturaLlegada}
              />
            </CampoFormulario>
            <CampoFormulario
              etiqueta="Indicador de congelación"
              htmlFor="item-indicadorCongelacion"
              error={errores.indicadorCongelacion}
            >
              <select {...propsControl('indicadorCongelacion')} value={valores.indicadorCongelacion}>
                <option value="">Selecciona…</option>
                {OPCIONES_INDICADOR_CONGELACION.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.etiqueta}
                  </option>
                ))}
              </select>
            </CampoFormulario>
            <CampoFormulario
              etiqueta="Soporte del transporte"
              htmlFor="item-soporteTemperatura"
              error={errores.soporteTemperatura}
              obligatorio={false}
              ayuda="Ej: Descarga datalogger TX-123"
            >
              <input {...propsControl('soporteTemperatura')} value={valores.soporteTemperatura} />
            </CampoFormulario>
          </div>

          {temperaturaFueraDeRango && (
            <CampoFormulario
              etiqueta="Concepto de estabilidad del titular"
              htmlFor="item-conceptoTitular"
              error={errores.conceptoTitular}
              ayuda="La temperatura está fuera de rango: el titular debe conceptuar sobre la excursión"
            >
              <select {...propsControl('conceptoTitular')} value={valores.conceptoTitular}>
                {OPCIONES_CONCEPTO_TITULAR.map((opcion) => (
                  <option key={opcion.valor} value={opcion.valor}>
                    {opcion.etiqueta}
                  </option>
                ))}
              </select>
            </CampoFormulario>
          )}
        </fieldset>
      )}

      {/* ===== 6. INSPECCIÓN FÍSICA ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>
          {valores.requiereCadenaFrio ? '6' : '5'}. Inspección organoléptica y de empaques
        </legend>

        <div className="grid gap-3 lg:grid-cols-2">
          {ASPECTOS_INSPECCION.map((aspecto) => {
            const nombre = `inspeccion_${aspecto.clave}`

            return (
              <fieldset key={aspecto.clave} className="rounded-lg bg-white p-3">
                <legend className="sr-only">{aspecto.etiqueta}</legend>
                <p className="text-sm font-medium text-gray-800" aria-hidden="true">
                  {aspecto.etiqueta}
                </p>
                <p className="text-xs text-gray-500">{aspecto.ayuda}</p>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {RESULTADOS_INSPECCION.map((resultado) => {
                    const seleccionado = valores.inspeccion[aspecto.clave] === resultado.valor

                    return (
                      <label
                        key={resultado.valor}
                        className={`flex cursor-pointer items-center justify-center rounded-md border px-2 py-1.5 text-center text-xs font-semibold focus-within:ring-2 focus-within:ring-farma-azul ${
                          seleccionado
                            ? CLASES_RESULTADO[resultado.valor]
                            : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name={nombre}
                          value={resultado.valor}
                          checked={seleccionado}
                          onChange={manejarCambio}
                          className="sr-only"
                        />
                        {resultado.etiqueta}
                      </label>
                    )
                  })}
                </div>
                {errores[nombre] && <p className="mt-1 text-xs text-red-600">{errores[nombre]}</p>}
              </fieldset>
            )
          })}
        </div>
      </fieldset>

      {/* ===== 7. EXCEPCIONES Y NOVEDADES ===== */}
      <fieldset className={CLASE_FIELDSET}>
        <legend className={CLASE_LEGEND}>
          {valores.requiereCadenaFrio ? '7' : '6'}. Excepciones y novedades
        </legend>

        {vidaUtilInsuficiente && (
          <div className="space-y-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <label className="flex items-start gap-2 text-sm text-amber-900">
              <input
                type="checkbox"
                name="excepcionVidaUtil"
                checked={valores.excepcionVidaUtil}
                onChange={manejarCambio}
                className="mt-0.5 h-4 w-4 accent-farma-azul"
              />
              <span>
                <strong>Aprobación por excepción de vida útil</strong> (decisión del director técnico)
              </span>
            </label>

            {valores.excepcionVidaUtil && (
              <>
                <CampoFormulario
                  etiqueta="Justificación (consumo proyectado)"
                  htmlFor="item-justificacionExcepcion"
                  error={errores.justificacionExcepcion}
                >
                  <textarea
                    {...propsControl('justificacionExcepcion')}
                    rows={2}
                    value={valores.justificacionExcepcion}
                    placeholder="Ej: Rotación de 3 frascos/mes; las 5 unidades se agotan en 2 meses"
                  />
                </CampoFormulario>
                <label className="flex items-start gap-2 text-sm text-amber-900">
                  <input
                    type="checkbox"
                    name="compromisoCanje"
                    checked={valores.compromisoCanje}
                    onChange={manejarCambio}
                    className="mt-0.5 h-4 w-4 accent-farma-azul"
                  />
                  El proveedor entregó carta de compromiso de canje por vencimiento
                </label>
              </>
            )}
          </div>
        )}

        <label className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
          <input
            type="checkbox"
            name="sospechaFalsificacion"
            checked={valores.sospechaFalsificacion}
            onChange={manejarCambio}
            className="mt-0.5 h-4 w-4 accent-red-600"
          />
          <span>
            <strong>Sospecha de falsificación o adulteración</strong>: empaques o rótulos
            inconsistentes, lote inexistente, registro que no corresponde.
          </span>
        </label>

        <CampoFormulario
          etiqueta="Observaciones"
          htmlFor="item-observaciones"
          error={errores.observaciones}
          obligatorio={valores.sospechaFalsificacion}
        >
          <textarea {...propsControl('observaciones')} rows={2} value={valores.observaciones} />
        </CampoFormulario>
      </fieldset>

      {/* ===== DICTAMEN PRELIMINAR ===== */}
      <div className="rounded-xl border border-gray-200 bg-white p-4" aria-live="polite">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <h4 className="text-sm font-semibold text-gray-800">Dictamen preliminar</h4>
          {evaluacion && <BadgeDictamen dictamen={evaluacion.dictamen} />}
        </div>
        {evaluacion ? (
          <ListaCausales causales={evaluacion.causales} />
        ) : (
          <p className="text-sm text-gray-500">
            Completa los campos obligatorios para calcular el dictamen.
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={alCancelar} className={CLASE_BOTON_SECUNDARIO}>
          Cancelar
        </button>
        <button type="submit" className={CLASE_BOTON_PRIMARIO}>
          {modoEdicion ? 'Guardar cambios del ítem' : 'Agregar al acta'}
        </button>
      </div>
    </form>
  )
}

export default FormularioItemRecepcion
