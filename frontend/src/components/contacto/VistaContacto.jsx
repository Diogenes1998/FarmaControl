import EncabezadoVista from '../ui/EncabezadoVista.jsx'
import VentanaChat from '../chat/VentanaChat.jsx'
import FormularioContacto from './FormularioContacto.jsx'

// Vista 4: chat de conversación con IA + formulario de contacto
function VistaContacto() {
  return (
    <div className="space-y-5">
      <EncabezadoVista
        etiqueta="Hablemos"
        titulo="Asistente con IA y contacto"
        descripcion="Pregúntale a Farmi, nuestro asistente con inteligencia artificial (Google Gemini), o déjanos tus datos y te contactamos para implementar FarmaControl en tu droguería."
      />

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <VentanaChat />
        <FormularioContacto />
      </div>
    </div>
  )
}

export default VistaContacto
