import { useEffect, useRef } from 'react'

import BadgeStock from '../inventario/BadgeStock.jsx'
import { SinDato, TablaLotes, VencimientoLote } from '../inventario/DatosLote.jsx'
import { iconoCategoria } from '../../data/iconosCategoria.js'
import { calcularPrecioUnitario } from '../../utils/calculos.js'
import { formatearPesos } from '../../utils/formatos.js'
import { pluralizar } from '../../utils/texto.js'

// Una fila "atributo: valor" del detalle
function Atributo({ etiqueta, children, ancho = false }) {
  return (
    <div className={`rounded-xl bg-sky-50/60 px-3 py-2.5 ${ancho ? 'col-span-2' : ''}`}>
      <dt className="text-xs font-medium text-gray-500">{etiqueta}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-gray-800">{children}</dd>
    </div>
  )
}

/**
 * Sección "Ver detalle" desplegada en un sidebar lateral.
 * Muestra TODOS los atributos del producto (más de los 8 exigidos):
 * código, nombre, descripción, categoría, disponibilidad, unidades por caja,
 * precio por caja, precio por unidad, lote, vencimiento y registro INVIMA.
 */
function DetalleProducto({ medicamento, lotes, alCerrar }) {
  const botonCerrar = useRef(null)
  const abierto = medicamento !== null

  // Ciclo de vida del sidebar: al abrir se enfoca "Cerrar", se bloquea el
  // scroll de la página y Escape lo cierra; al cerrar se deshace todo.
  useEffect(() => {
    if (!abierto) return

    const enfocadoAntes = document.activeElement
    const overflowAnterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    botonCerrar.current?.focus()

    function manejarTecla(evento) {
      if (evento.key === 'Escape') alCerrar()
    }
    window.addEventListener('keydown', manejarTecla)

    return () => {
      window.removeEventListener('keydown', manejarTecla)
      document.body.style.overflow = overflowAnterior
      if (enfocadoAntes instanceof HTMLElement) enfocadoAntes.focus()
    }
  }, [abierto, alCerrar])

  if (!abierto) return null

  const { id, nombre, descripcion, categoria, cajas, unidadesPorCaja, precioCaja } = medicamento
  const [primerLote] = lotes

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Fondo oscuro: clic para cerrar */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={alCerrar}
        className="absolute inset-0 bg-slate-900/40 motion-safe:animate-aparecer"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-detalle"
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl motion-safe:animate-entrar-derecha"
      >
        <header className="flex items-start justify-between gap-3 border-b border-sky-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-2xl" aria-hidden="true">
              {iconoCategoria(categoria)}
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-farma-verde">Ver detalle</p>
              <h3 id="titulo-detalle" className="text-lg font-bold leading-tight text-gray-800">
                {nombre}
              </h3>
            </div>
          </div>
          <button
            ref={botonCerrar}
            type="button"
            onClick={alCerrar}
            className="rounded-lg px-2 py-1 text-sm font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800"
          >
            ✕ <span className="sr-only">Cerrar detalle</span>
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          <dl className="grid grid-cols-2 gap-2.5">
            <Atributo etiqueta="Código">
              <span className="font-mono">{id}</span>
            </Atributo>
            <Atributo etiqueta="Categoría">{categoria}</Atributo>
            <Atributo etiqueta="Descripción" ancho>
              <span className="font-normal text-gray-700">{descripcion || 'Sin descripción registrada.'}</span>
            </Atributo>
            <Atributo etiqueta="Disponibilidad">
              <span className="flex flex-wrap items-center gap-2">
                {pluralizar(cajas, 'caja', 'cajas')} <BadgeStock cajas={cajas} />
              </span>
            </Atributo>
            <Atributo etiqueta="Unidades por caja">{unidadesPorCaja}</Atributo>
            <Atributo etiqueta="Precio por caja">
              <span className="text-farma-verde">{formatearPesos(precioCaja)}</span>
            </Atributo>
            <Atributo etiqueta="Precio por unidad">
              {formatearPesos(calcularPrecioUnitario(precioCaja, unidadesPorCaja))}
            </Atributo>
            <Atributo etiqueta="Lote (sale primero)">
              {primerLote ? <span className="font-mono">{primerLote.lote}</span> : <SinDato />}
            </Atributo>
            <Atributo etiqueta="Vencimiento">
              {primerLote ? <VencimientoLote lote={primerLote} /> : <SinDato />}
            </Atributo>
            <Atributo etiqueta="Registro sanitario INVIMA" ancho>
              {primerLote ? primerLote.registroSanitario : <SinDato />}
            </Atributo>
          </dl>

          {lotes.length > 0 && (
            <section>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                {pluralizar(lotes.length, 'lote disponible', 'lotes disponibles')} (orden FEFO)
              </h4>
              <div className="rounded-xl border border-sky-100 p-3">
                <TablaLotes lotes={lotes} />
              </div>
            </section>
          )}

          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
            ⚕️ La información es de inventario. Para indicaciones o dosis, consulta al químico farmacéutico o a tu médico.
          </p>
        </div>
      </aside>
    </div>
  )
}

export default DetalleProducto
