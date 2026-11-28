// Etiqueta de conexión según el estado: 'cargando' | 'listo' | 'error'
const ESTADOS_CONEXION = {
  cargando: { clases: 'bg-white/20', icono: '…', texto: 'Conectando…' },
  listo: { clases: 'bg-farma-verde', icono: '✔', texto: 'Conectado a la base de datos' },
  error: { clases: 'bg-red-600', icono: '✕', texto: 'Sin conexión con el servidor' },
}

function Encabezado({ estadoConexion = 'cargando' }) {
  const conexion = ESTADOS_CONEXION[estadoConexion]

  return (
    <header className="bg-farma-azul text-white shadow-md print:hidden">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {/* El logo lleva al inicio (#/inicio lo interpreta ProveedorNavegacion) */}
        <a href="#/inicio" className="flex items-center gap-3 rounded-xl focus-visible:outline-white">
          <div
            className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center text-2xl"
            aria-hidden="true"
          >
            💊
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold leading-tight">
              FarmaControl
            </h1>
            <p className="text-sky-100 text-sm">
              Gestión y control de inventario farmacéutico
            </p>
          </div>
        </a>

        <span
          className={`self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full ${conexion.clases}`}
        >
          <span aria-hidden="true">{conexion.icono}</span>
          {conexion.texto}
        </span>
      </div>
    </header>
  )
}

export default Encabezado
