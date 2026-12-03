import { useState } from 'react'

import CampoFormulario from '../ui/CampoFormulario.jsx'
import Aviso from '../ui/Aviso.jsx'
import { CLASE_BOTON_PRIMARIO, CLASE_BOTON_SECUNDARIO, claseControl } from '../ui/estilosFormulario.js'
import { api, mensajeDeError } from '../../servicios/api.js'
import {
  CONTACTO_VACIO,
  LIMITES_CONTACTO,
  contieneNoDigitos,
  contieneNoLetras,
  filtrarDigitos,
  filtrarLetras,
  normalizarContacto,
  validarCampoContacto,
  validarContacto,
} from '../../utils/validacionContacto.js'

// Aviso inmediato cuando se intenta escribir un carácter no permitido
const AVISO_LETRAS = 'Solo se permiten letras (sin números ni símbolos).'
const AVISO_NUMEROS = 'Solo se permiten números.'

// Formulario de contacto: nombre, apellidos, correo, teléfono y descripción del proyecto
function FormularioContacto() {
  const [valores, setValores] = useState(CONTACTO_VACIO)
  const [errores, setErrores] = useState({})
  const [tocados, setTocados] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)
  const [confirmacion, setConfirmacion] = useState(null)

  // Filtra lo que se escribe según el campo y revalida si ya fue tocado
  function manejarCambio(evento) {
    const { name, value } = evento.target
    let limpio = value
    let aviso = null

    if (name === 'nombre' || name === 'apellidos') {
      limpio = filtrarLetras(value, LIMITES_CONTACTO[name])
      if (contieneNoLetras(value)) aviso = AVISO_LETRAS
    } else if (name === 'telefono') {
      limpio = filtrarDigitos(value, LIMITES_CONTACTO.telefonoMax)
      if (contieneNoDigitos(value)) aviso = AVISO_NUMEROS
    }

    setValores((anteriores) => ({ ...anteriores, [name]: limpio }))
    setErrores((anteriores) => ({
      ...anteriores,
      [name]: aviso ?? (tocados[name] ? validarCampoContacto(name, limpio) : null),
    }))
    setErrorEnvio(null)
  }

  // Al salir de un campo se valida
  function manejarSalida(evento) {
    const { name, value } = evento.target
    setTocados((anteriores) => ({ ...anteriores, [name]: true }))
    setErrores((anteriores) => ({ ...anteriores, [name]: validarCampoContacto(name, value) }))
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()

    const datos = normalizarContacto(valores)
    const encontrados = validarContacto(datos)
    setErrores(encontrados)
    setTocados({ nombre: true, apellidos: true, correo: true, telefono: true, descripcion: true })

    if (Object.keys(encontrados).length > 0) {
      // Lleva el foco al primer campo con error
      const primero = Object.keys(encontrados)[0]
      document.getElementById(`contacto-${primero}`)?.focus()
      return
    }

    setEnviando(true)
    setErrorEnvio(null)

    try {
      const respuesta = await api.crear('/contacto', datos)
      setConfirmacion({ ...datos, radicado: respuesta.radicado })
      setValores(CONTACTO_VACIO)
      setTocados({})
    } catch (error) {
      setErrorEnvio(mensajeDeError(error))
    } finally {
      setEnviando(false)
    }
  }

  function nuevaSolicitud() {
    setConfirmacion(null)
    setErrores({})
  }

  // Propiedades comunes de accesibilidad para cada control
  function propsControl(campo) {
    return {
      id: `contacto-${campo}`,
      name: campo,
      value: valores[campo],
      onChange: manejarCambio,
      onBlur: manejarSalida,
      'aria-invalid': Boolean(errores[campo]),
      'aria-describedby': `contacto-${campo}-mensaje`,
      'aria-required': true,
      className: claseControl(Boolean(errores[campo])),
    }
  }

  return (
    <section
      aria-labelledby="titulo-contacto"
      className="rounded-2xl border border-sky-100 bg-white shadow-sm"
    >
      <div className="border-b border-sky-50 px-5 py-4">
        <h3 id="titulo-contacto" className="flex items-center gap-2 text-lg font-semibold text-gray-800">
          <span aria-hidden="true">📨</span> Formulario de contacto
        </h3>
        <p className="text-sm text-gray-500">Cuéntanos sobre tu droguería o proyecto. Todos los campos son obligatorios.</p>
      </div>

      {confirmacion ? (
        <div role="status" className="space-y-4 p-5 text-center motion-safe:animate-subir">
          <p className="text-5xl" aria-hidden="true">
            ✅
          </p>
          <h4 className="text-lg font-bold text-gray-800">¡Gracias, {confirmacion.nombre}!</h4>
          <p className="text-sm text-gray-600">
            Recibimos tu solicitud <strong className="font-mono text-farma-azul">{confirmacion.radicado}</strong>. Te
            contactaremos al correo <strong>{confirmacion.correo}</strong> o al teléfono{' '}
            <strong>{confirmacion.telefono}</strong>.
          </p>
          <button type="button" onClick={nuevaSolicitud} className={CLASE_BOTON_SECUNDARIO}>
            Enviar otra solicitud
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={manejarEnvio} className="space-y-4 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <CampoFormulario etiqueta="Nombre" htmlFor="contacto-nombre" error={errores.nombre} ayuda="Solo letras, máximo 20.">
              <input {...propsControl('nombre')} type="text" autoComplete="given-name" maxLength={LIMITES_CONTACTO.nombre} />
            </CampoFormulario>

            <CampoFormulario
              etiqueta="Apellidos"
              htmlFor="contacto-apellidos"
              error={errores.apellidos}
              ayuda="Solo letras, máximo 20."
            >
              <input
                {...propsControl('apellidos')}
                type="text"
                autoComplete="family-name"
                maxLength={LIMITES_CONTACTO.apellidos}
              />
            </CampoFormulario>
          </div>

          <CampoFormulario etiqueta="Correo electrónico" htmlFor="contacto-correo" error={errores.correo} ayuda="Ej: nombre@correo.com">
            <input {...propsControl('correo')} type="email" autoComplete="email" maxLength={LIMITES_CONTACTO.correo} />
          </CampoFormulario>

          <CampoFormulario
            etiqueta="Teléfono"
            htmlFor="contacto-telefono"
            error={errores.telefono}
            ayuda={`Solo números, de ${LIMITES_CONTACTO.telefonoMin} a ${LIMITES_CONTACTO.telefonoMax} dígitos.`}
          >
            <input
              {...propsControl('telefono')}
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              maxLength={LIMITES_CONTACTO.telefonoMax}
            />
          </CampoFormulario>

          <CampoFormulario
            etiqueta="Descripción del proyecto"
            htmlFor="contacto-descripcion"
            error={errores.descripcion}
            ayuda={`${valores.descripcion.length}/${LIMITES_CONTACTO.descripcionMax} caracteres`}
          >
            <textarea
              {...propsControl('descripcion')}
              rows={4}
              maxLength={LIMITES_CONTACTO.descripcionMax}
              placeholder="Ej: Tengo una droguería en el barrio y quiero controlar lotes y vencimientos."
            />
          </CampoFormulario>

          {errorEnvio && <Aviso tipo="error" mensaje={errorEnvio} alCerrar={() => setErrorEnvio(null)} />}

          <button type="submit" disabled={enviando} className={`${CLASE_BOTON_PRIMARIO} w-full py-2.5`}>
            {enviando ? 'Enviando…' : 'Enviar información'}
          </button>
        </form>
      )}
    </section>
  )
}

export default FormularioContacto
