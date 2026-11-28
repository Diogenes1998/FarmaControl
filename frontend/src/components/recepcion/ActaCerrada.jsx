import BadgeDictamen from './BadgeDictamen.jsx'
import ListaCausales from './ListaCausales.jsx'
import { CLASE_BOTON_PRIMARIO } from '../ui/estilosFormulario.js'
import { ESTADOS_REGISTRO, TIPOS_PRODUCTO } from '../../data/recepcion.js'
import { formatearFechaHora, formatearVidaUtil } from '../../utils/recepcion/fechas.js'

function etiqueta(opciones, valor) {
  return opciones.find((opcion) => opcion.valor === valor)?.etiqueta ?? '—'
}

// Vista de solo lectura del acta cerrada, preparada para imprimir o guardar como PDF
function ActaCerrada({ acta }) {
  const datosGenerales = [
    ['Fecha de recepción', formatearFechaHora(acta.fechaRecepcion)],
    ['Proveedor', acta.proveedor],
    ['NIT', acta.nit],
    ['Orden de compra', acta.ordenCompra],
    ['Factura', acta.factura],
    ['Remisión', acta.remision || '—'],
    ['Transportador', acta.transportador || '—'],
    ['Cierre del acta', formatearFechaHora(acta.fechaCierre)],
  ]

  return (
    <article className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm print:border-0 print:p-0 print:shadow-none">
      <header className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-farma-azul">
            FarmaControl · Servicio farmacéutico
          </p>
          <h2 className="text-xl font-bold text-gray-800">Acta de recepción técnica {acta.id}</h2>
          <p className="text-sm text-gray-500">
            Decreto 780 de 2016 · Resolución 1403 de 2007
          </p>
        </div>
        <button type="button" onClick={() => window.print()} className={`${CLASE_BOTON_PRIMARIO} print:hidden`}>
          🖨️ Imprimir / guardar PDF
        </button>
      </header>

      <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm md:grid-cols-4">
        {datosGenerales.map(([titulo, valor]) => (
          <div key={titulo}>
            <dt className="text-xs text-gray-500">{titulo}</dt>
            <dd className="font-medium text-gray-800">{valor}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
        <p className="rounded-lg bg-emerald-50 p-2 text-emerald-800">
          <strong className="block text-xl">{acta.resumen.aprobado}</strong> aprobados
        </p>
        <p className="rounded-lg bg-amber-50 p-2 text-amber-800">
          <strong className="block text-xl">{acta.resumen.cuarentena}</strong> en cuarentena
        </p>
        <p className="rounded-lg bg-red-50 p-2 text-red-800">
          <strong className="block text-xl">{acta.resumen.rechazado}</strong> rechazados
        </p>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Ítems del acta {acta.id} con su dictamen</caption>
          <thead className="bg-sky-50 text-xs uppercase tracking-wide text-gray-600">
            <tr>
              <th scope="col" className="px-2 py-2">Producto</th>
              <th scope="col" className="px-2 py-2">Lote / Venc.</th>
              <th scope="col" className="px-2 py-2">Registro sanitario</th>
              <th scope="col" className="px-2 py-2 text-right whitespace-nowrap">OC / Fact. / Rec.</th>
              <th scope="col" className="px-2 py-2">Dictamen</th>
            </tr>
          </thead>
          {acta.items.map((item) => (
            <tbody key={item.id} className="border-b border-gray-200 break-inside-avoid">
              <tr className="align-top">
                <td className="px-2 pt-3">
                  <p className="font-semibold text-gray-800">{item.nombreProducto}</p>
                  <p className="text-xs text-gray-500">
                    {item.presentacion} · {etiqueta(TIPOS_PRODUCTO, item.tipoProducto)}
                    {item.requiereCadenaFrio &&
                      ` · ❄️ ${item.temperaturaLlegada ?? 'sin dato'} °C`}
                  </p>
                </td>
                <td className="px-2 pt-3 whitespace-nowrap">
                  <p className="font-mono">{item.lote}</p>
                  <p className="text-xs text-gray-500">
                    {item.sinVencimiento ? 'Sin vencimiento' : item.vencimiento} ·{' '}
                    {formatearVidaUtil(item.evaluacion.vidaUtilMeses)}
                  </p>
                </td>
                <td className="px-2 pt-3">
                  <p>{item.registroSanitario}</p>
                  <p className="text-xs text-gray-500">
                    {etiqueta(ESTADOS_REGISTRO, item.estadoRegistro)} · {item.titular}
                  </p>
                </td>
                <td className="px-2 pt-3 text-right tabular-nums">
                  {item.cantidadOrdenCompra} / {item.cantidadFacturada} / {item.cantidadRecibida}
                </td>
                <td className="px-2 pt-3">
                  <BadgeDictamen dictamen={item.evaluacion.dictamen} />
                </td>
              </tr>
              <tr>
                <td colSpan={5} className="px-2 pb-3 pt-2">
                  <ListaCausales causales={item.evaluacion.causales} />
                  {item.observaciones && (
                    <p className="mt-1 text-xs text-gray-600">Observaciones: {item.observaciones}</p>
                  )}
                </td>
              </tr>
            </tbody>
          ))}
        </table>
      </div>

      <footer className="mt-8 grid gap-8 sm:grid-cols-2">
        {[
          ['Responsable de la recepción', acta.responsableRecepcion],
          ['Director técnico', acta.directorTecnico],
        ].map(([rol, nombre]) => (
          <div key={rol} className="text-sm">
            <div className="h-10 border-b border-gray-400" aria-hidden="true" />
            <p className="mt-1 font-medium text-gray-800">{nombre}</p>
            <p className="text-xs text-gray-500">{rol}</p>
          </div>
        ))}
      </footer>
    </article>
  )
}

export default ActaCerrada
