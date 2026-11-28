import RedesSociales from '../ui/RedesSociales.jsx'

// Perfil de un integrante del equipo: foto, nombre, rol, biografía y redes
function TarjetaIntegrante({ integrante }) {
  const { nombre, rol, foto, bio, redes } = integrante

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-sky-100 p-5 sm:flex-row">
      <img
        src={foto}
        alt={`Foto de ${nombre}`}
        className="h-24 w-24 shrink-0 rounded-2xl bg-sky-100 object-cover"
        width="96"
        height="96"
        loading="lazy"
      />
      <div className="min-w-0">
        <h3 className="text-lg font-semibold text-gray-800">{nombre}</h3>
        <p className="text-sm font-medium text-farma-verde">{rol}</p>
        <p className="mt-2 text-sm text-gray-600">{bio}</p>
        <RedesSociales redes={redes} compacto className="mt-3" />
      </div>
    </article>
  )
}

export default TarjetaIntegrante
