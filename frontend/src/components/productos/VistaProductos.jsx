import { useCallback, useState } from 'react'

import EncabezadoVista from '../ui/EncabezadoVista.jsx'
import FiltrosProductos from './FiltrosProductos.jsx'
import TarjetaProducto from './TarjetaProducto.jsx'
import Paginacion from './Paginacion.jsx'
import DetalleProducto from './DetalleProducto.jsx'
import { PRODUCTOS_POR_PAGINA } from '../../data/constantes.js'
import { FILTROS_INICIALES, filtrarMedicamentos } from '../../utils/filtros.js'
import { agruparLotesDisponibles } from '../../utils/lotesInventario.js'
import { paginar } from '../../utils/paginacion.js'
import { pluralizar } from '../../utils/texto.js'

// Vista 2: listado de productos con filtros, paginación y detalle en sidebar
function VistaProductos({ medicamentos, lotes }) {
  // Filtros APLICADOS (los del formulario solo se aplican al presionar "Filtrar")
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [pagina, setPagina] = useState(1)
  const [idSeleccionado, setIdSeleccionado] = useState(null)

  const lotesPorMedicamento = agruparLotesDisponibles(lotes)
  const filtrados = filtrarMedicamentos(medicamentos, filtros, lotesPorMedicamento)
  const { elementos, desde, hasta, pagina: paginaActual, paginas } = paginar(
    filtrados,
    pagina,
    PRODUCTOS_POR_PAGINA
  )
  const seleccionado = medicamentos.find((medicamento) => medicamento.id === idSeleccionado) ?? null

  // Función estable: el sidebar la usa dentro de un useEffect (tecla Escape)
  const cerrarDetalle = useCallback(() => setIdSeleccionado(null), [])

  function aplicarFiltros(nuevosFiltros) {
    setFiltros(nuevosFiltros)
    setPagina(1)
  }

  function cambiarPagina(nuevaPagina) {
    setPagina(nuevaPagina)
    document.getElementById('lista-productos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="space-y-5">
      <EncabezadoVista
        etiqueta="Catálogo"
        titulo="Catálogo de productos"
        descripcion="Medicamentos y dispositivos disponibles en la droguería. Filtra por categoría o busca por nombre y abre el detalle para ver lote, vencimiento y registro INVIMA."
      />

      <FiltrosProductos
        medicamentos={medicamentos}
        filtrosAplicados={filtros}
        alFiltrar={aplicarFiltros}
        alLimpiar={() => aplicarFiltros(FILTROS_INICIALES)}
      />

      <section id="lista-productos" aria-labelledby="titulo-lista" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id="titulo-lista" className="text-sm font-semibold text-gray-700">
            {filtrados.length === 0
              ? 'Sin resultados'
              : `Mostrando ${desde}–${hasta} de ${pluralizar(filtrados.length, 'producto', 'productos')}`}
          </h3>
          <p className="text-xs text-gray-500">
            Página {paginaActual} de {paginas}
          </p>
        </div>

        {filtrados.length === 0 ? (
          <div className="rounded-2xl border border-sky-100 bg-white py-12 text-center">
            <p className="text-4xl" aria-hidden="true">
              🔍
            </p>
            <p className="mt-2 font-medium text-gray-700">Ningún producto coincide con los filtros</p>
            <p className="text-sm text-gray-500">Prueba otra categoría o usa “Limpiar filtros”.</p>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {elementos.map((medicamento) => (
              <TarjetaProducto
                key={medicamento.id}
                medicamento={medicamento}
                seleccionado={medicamento.id === idSeleccionado}
                alVerDetalle={() => setIdSeleccionado(medicamento.id)}
              />
            ))}
          </ul>
        )}

        <Paginacion pagina={paginaActual} paginas={paginas} alCambiar={cambiarPagina} />
      </section>

      <DetalleProducto
        medicamento={seleccionado}
        lotes={seleccionado ? lotesPorMedicamento[seleccionado.id] ?? [] : []}
        alCerrar={cerrarDetalle}
      />
    </div>
  )
}

export default VistaProductos
