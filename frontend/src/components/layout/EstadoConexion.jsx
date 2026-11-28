import { CLASE_BOTON_PRIMARIO } from '../ui/estilosFormulario.js'

// Pantallas mientras se conecta con el servidor o si la conexión falla
function EstadoConexion({ estado, error, alReintentar }) {
  if (estado === 'cargando') {
    return (
      <div className="py-20 text-center text-gray-500" role="status">
        <p className="text-4xl motion-safe:animate-pulse" aria-hidden="true">
          💊
        </p>
        <p className="mt-3 font-medium">Conectando con la base de datos…</p>
      </div>
    )
  }

  return (
    <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
      <p className="text-3xl" aria-hidden="true">
        🔌
      </p>
      <h2 className="mt-2 text-lg font-semibold text-gray-800">No se pudo cargar la información</h2>
      <p className="mt-1 text-sm text-red-700">{error}</p>
      <ol className="mt-4 list-decimal space-y-1 pl-5 text-sm text-gray-600">
        <li>Verifica que MySQL esté iniciado.</li>
        <li>
          En la carpeta del proyecto (donde está <code>server.js</code>), ejecuta{' '}
          <code>node server.js</code> y revisa lo que dice la terminal.
        </li>
        <li>
          Si es la primera vez, ejecuta <code>sql/drogueria_db.sql</code> y luego{' '}
          <code>sql/recepcion_tecnica.sql</code> en MySQL Workbench.
        </li>
      </ol>
      <button type="button" onClick={alReintentar} className={`${CLASE_BOTON_PRIMARIO} mt-5`}>
        Reintentar
      </button>
    </div>
  )
}

export default EstadoConexion
