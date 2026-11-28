import { useState } from 'react'

import { CATEGORIAS } from '../../data/constantes.js'
import { FILTROS_INICIALES, contarPorCategoria, hayFiltrosActivos } from '../../utils/filtros.js'
import {
  CLASE_BOTON_PRIMARIO,
  CLASE_BOTON_SECUNDARIO,
  claseControl,
} from '../ui/estilosFormulario.js'

/**
 * Sección de filtros del catálogo (2 atributos):
 *  1. Categoría → selector (requisito: "uno de los filtros debe ser un selector")
 *  2. Nombre, código o lote → texto libre (segundo filtro, de libre elección)
 * Los cambios se guardan en un borrador y se aplican con el botón "Filtrar".
 */
function FiltrosProductos({ medicamentos, filtrosAplicados, alFiltrar, alLimpiar }) {
  const [borrador, setBorrador] = useState(filtrosAplicados)
  const conteoCategorias = contarPorCategoria(medicamentos)

  const hayAplicados = hayFiltrosActivos(filtrosAplicados)
  const hayCambiosSinAplicar =
    borrador.texto.trim() !== filtrosAplicados.texto.trim() || borrador.categoria !== filtrosAplicados.categoria
  const puedeLimpiar = hayAplicados || hayFiltrosActivos(borrador)

  function manejarCambio(evento) {
    const { name, value } = evento.target
    setBorrador((anterior) => ({ ...anterior, [name]: value }))
  }

  function manejarEnvio(evento) {
    evento.preventDefault() // Enter en el buscador también filtra
    alFiltrar({ ...FILTROS_INICIALES, texto: borrador.texto.trim(), categoria: borrador.categoria })
  }

  function limpiar() {
    setBorrador(FILTROS_INICIALES)
    alLimpiar()
  }

  return (
    <form
      role="search"
      aria-label="Filtrar productos"
      onSubmit={manejarEnvio}
      className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm"
    >
      <div className="grid gap-3 md:grid-cols-[14rem_1fr_auto] md:items-end">
        <div>
          <label htmlFor="catalogo-categoria" className="mb-1 block text-xs font-medium text-gray-600">
            Categoría
          </label>
          <select
            id="catalogo-categoria"
            name="categoria"
            value={borrador.categoria}
            onChange={manejarCambio}
            className={claseControl(false)}
          >
            <option value="todas">Todas ({medicamentos.length})</option>
            {CATEGORIAS.map((categoria) => {
              const cantidad = conteoCategorias[categoria] ?? 0
              return (
                <option key={categoria} value={categoria} disabled={cantidad === 0}>
                  {categoria} ({cantidad})
                </option>
              )
            })}
          </select>
        </div>

        <div>
          <label htmlFor="catalogo-texto" className="mb-1 block text-xs font-medium text-gray-600">
            Nombre, código o lote
          </label>
          <input
            id="catalogo-texto"
            name="texto"
            type="search"
            value={borrador.texto}
            onChange={manejarCambio}
            placeholder="Ej: acetaminofén, MED-004 o AC2201"
            autoComplete="off"
            maxLength={60}
            className={claseControl(false)}
          />
        </div>

        <div className="flex gap-2">
          <button type="submit" className={`${CLASE_BOTON_PRIMARIO} flex-1 md:flex-none`}>
            🔍 Filtrar
          </button>
          <button
            type="button"
            onClick={limpiar}
            disabled={!puedeLimpiar}
            className={`${CLASE_BOTON_SECUNDARIO} flex-1 md:flex-none`}
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      <p className="mt-3 min-h-4 text-xs text-gray-500" aria-live="polite">
        {hayCambiosSinAplicar
          ? 'Tienes cambios sin aplicar: presiona “Filtrar”.'
          : hayAplicados
            ? `Filtros aplicados: ${[
                filtrosAplicados.categoria !== 'todas' ? `categoría “${filtrosAplicados.categoria}”` : null,
                filtrosAplicados.texto ? `búsqueda “${filtrosAplicados.texto}”` : null,
              ]
                .filter(Boolean)
                .join(' · ')}`
            : ''}
      </p>
    </form>
  )
}

export default FiltrosProductos
