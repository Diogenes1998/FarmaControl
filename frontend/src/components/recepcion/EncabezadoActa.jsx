import CampoFormulario from '../ui/CampoFormulario.jsx'
import { claseControl } from '../ui/estilosFormulario.js'

// Campos del encabezado: [nombre, etiqueta, obligatorio, ayuda]
const CAMPOS = [
  ['proveedor', 'Proveedor (razón social)', true, ''],
  ['nit', 'NIT del proveedor', true, 'Ej: 900.123.456-7'],
  ['ordenCompra', 'No. de orden de compra', true, ''],
  ['factura', 'No. de factura', true, ''],
  ['remision', 'No. de remisión', false, ''],
  ['transportador', 'Transportador', false, ''],
  ['responsableRecepcion', 'Responsable de la recepción', true, 'Quien recibe físicamente'],
  ['directorTecnico', 'Director técnico que dictamina', true, 'Químico farmacéutico o regente'],
]

// Los datos se guardan en el acta con cada tecla (no hay botón "guardar")
function EncabezadoActa({ acta, errores, alCambiar }) {
  function manejarCambio(evento) {
    const { name, value } = evento.target
    alCambiar({ ...acta, [name]: value })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <CampoFormulario
        etiqueta="Fecha y hora de recepción"
        htmlFor="acta-fechaRecepcion"
        error={errores.fechaRecepcion}
        ayuda="La vida útil se calcula con esta fecha"
      >
        <input
          id="acta-fechaRecepcion"
          name="fechaRecepcion"
          type="datetime-local"
          value={acta.fechaRecepcion}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.fechaRecepcion)}
          aria-describedby="acta-fechaRecepcion-mensaje"
          className={claseControl(errores.fechaRecepcion)}
        />
      </CampoFormulario>

      {CAMPOS.map(([nombre, etiqueta, obligatorio, ayuda]) => (
        <CampoFormulario
          key={nombre}
          etiqueta={etiqueta}
          htmlFor={`acta-${nombre}`}
          error={errores[nombre]}
          obligatorio={obligatorio}
          ayuda={ayuda}
        >
          <input
            id={`acta-${nombre}`}
            name={nombre}
            type="text"
            value={acta[nombre]}
            onChange={manejarCambio}
            maxLength={80}
            aria-invalid={Boolean(errores[nombre])}
            aria-describedby={`acta-${nombre}-mensaje`}
            className={claseControl(errores[nombre])}
          />
        </CampoFormulario>
      ))}
    </div>
  )
}

export default EncabezadoActa
