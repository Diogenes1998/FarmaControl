// Tarjeta con imagen para una tecnología o herramienta de IA
function TarjetaTecnologia({ nombre, imagen, etiqueta, descripcion }) {
  return (
    <li className="flex gap-4 rounded-2xl border border-sky-100 p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <img
        src={imagen}
        alt=""
        className="h-16 w-16 shrink-0 rounded-2xl"
        width="64"
        height="64"
        loading="lazy"
      />
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-farma-verde">{etiqueta}</p>
        <h3 className="font-semibold text-gray-800">{nombre}</h3>
        <p className="mt-1 text-sm text-gray-600">{descripcion}</p>
      </div>
    </li>
  )
}

export default TarjetaTecnologia
