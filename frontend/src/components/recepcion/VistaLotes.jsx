import { useState } from 'react'

import TarjetaSeccion from '../ui/TarjetaSeccion.jsx'
import TarjetaLote from './TarjetaLote.jsx'
import { ORDEN_ESTADOS_LOTE } from '../../data/recepcion.js'
import { normalizarTexto, pluralizar } from '../../utils/texto.js'

const FILTROS = [
  { valor: 'pendientes', etiqueta: 'Pendientes de decisión' },
  { valor: 'disponible', etiqueta: 'Disponibles' },
  { valor: 'cerrado', etiqueta: 'No conformidades cerradas' },
  { valor: 'todos', etiqueta: 'Todos' },
]

function cumpleFiltro(lote, filtro) {
  if (filtro === 'todos') return true
  if (filtro === 'pendientes') return lote.estado === 'cuarentena' || lote.estado === 'rechazado'
  return lote.estado === filtro
}

function VistaLotes({ lotes, medicamentos, alLiberar, alRechazar, alDisponer }) {
  const [filtro, setFiltro] = useState('pendientes')
  const [busqueda, setBusqueda] = useState('')

  const textoBuscado = normalizarTexto(busqueda)

  const conteo = (opcion) => lotes.filter((lote) => cumpleFiltro(lote, opcion)).length

  const visibles = lotes
    .filter((lote) => cumpleFiltro(lote, filtro))
    .filter(
      (lote) =>
        textoBuscado === '' ||
        normalizarTexto(lote.nombreProducto).includes(textoBuscado) ||
        normalizarTexto(lote.lote).includes(textoBuscado) ||
        normalizarTexto(lote.actaId).includes(textoBuscado)
    )
    // Primero lo que requiere acción; dentro de cada estado, lo más reciente primero
    .sort(
      (a, b) =>
        ORDEN_ESTADOS_LOTE.indexOf(a.estado) - ORDEN_ESTADOS_LOTE.indexOf(b.estado) ||
        b.id.localeCompare(a.id, 'es', { numeric: true })
    )

  return (
    <TarjetaSeccion
      titulo="Lotes y no conformes"
      descripcion="Bloqueo virtual de lo que no está apto para dispensar, y trazabilidad de cada lote"
      icono="🧪"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar lotes por estado">
          {FILTROS.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setFiltro(opcion.valor)}
              aria-pressed={filtro === opcion.valor}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                filtro === opcion.valor
                  ? 'border-farma-azul bg-farma-azul text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              {opcion.etiqueta} ({conteo(opcion.valor)})
            </button>
          ))}
        </div>

        <input
          type="search"
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Buscar producto, lote o acta"
          aria-label="Buscar lotes"
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm lg:w-72 focus:outline-none focus:ring-2 focus:ring-farma-azul"
        />
      </div>

      {visibles.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-4xl" aria-hidden="true">
            {lotes.length === 0 ? '📭' : '✅'}
          </p>
          <p className="mt-2 font-medium text-gray-700">
            {lotes.length === 0
              ? 'Aún no hay lotes: se crean al cerrar un acta de recepción.'
              : 'No hay lotes en esta categoría.'}
          </p>
        </div>
      ) : (
        <>
          <p className="mt-4 text-sm text-gray-500">
            Mostrando {pluralizar(visibles.length, 'lote', 'lotes')}
          </p>
          <ul className="mt-2 grid items-start gap-4 lg:grid-cols-2">
            {visibles.map((lote) => (
              <TarjetaLote
                key={lote.id}
                lote={lote}
                medicamentos={medicamentos}
                alLiberar={alLiberar}
                alRechazar={alRechazar}
                alDisponer={alDisponer}
              />
            ))}
          </ul>
        </>
      )}
    </TarjetaSeccion>
  )
}

export default VistaLotes
