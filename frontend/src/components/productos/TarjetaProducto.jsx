import BadgeStock from '../inventario/BadgeStock.jsx'
import { iconoCategoria } from '../../data/iconosCategoria.js'
import { formatearPesos } from '../../utils/formatos.js'

/**
 * Tarjeta del catálogo con los 5 atributos obligatorios:
 * 1. Código · 2. Nombre · 3. Categoría · 4. Precio por caja · 5. Disponibilidad
 */
function TarjetaProducto({ medicamento, seleccionado, alVerDetalle }) {
  const { id, nombre, categoria, precioCaja, cajas } = medicamento

  return (
    <li
      className={`flex flex-col rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        seleccionado ? 'border-farma-azul ring-2 ring-sky-200' : 'border-sky-100'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-2xl"
          aria-hidden="true"
        >
          {iconoCategoria(categoria)}
        </span>
        <span className="font-mono text-xs text-gray-500">{id}</span>
      </div>

      <h4 className="mt-3 font-semibold leading-snug text-gray-800">{nombre}</h4>

      <span className="mt-1 inline-block self-start rounded-full bg-sky-100 px-2 py-0.5 text-xs text-farma-azul">
        {categoria}
      </span>

      <dl className="mt-3 flex items-end justify-between gap-2">
        <div>
          <dt className="text-xs text-gray-500">Precio por caja</dt>
          <dd className="text-lg font-bold text-farma-verde">{formatearPesos(precioCaja)}</dd>
        </div>
        <div className="text-right">
          <dt className="sr-only">Disponibilidad</dt>
          <dd>
            <BadgeStock cajas={cajas} />
          </dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={alVerDetalle}
        aria-haspopup="dialog"
        className="mt-4 rounded-lg border border-farma-azul px-3 py-2 text-sm font-semibold text-farma-azul transition-colors hover:bg-farma-azul hover:text-white"
      >
        Ver detalle
        <span className="sr-only"> de {nombre}</span>
      </button>
    </li>
  )
}

export default TarjetaProducto
