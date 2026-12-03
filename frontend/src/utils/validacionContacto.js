// ============================================================
// VALIDACIÓN DEL FORMULARIO DE CONTACTO
// La usan el formulario (React) y el servidor (Express), igual que las
// reglas de recepción técnica: una sola fuente de verdad.
// ============================================================

export const LIMITES_CONTACTO = {
  nombre: 20,
  apellidos: 20,
  correo: 100,
  telefonoMin: 7,
  telefonoMax: 10,
  descripcionMin: 10,
  descripcionMax: 500,
}

export const CONTACTO_VACIO = {
  nombre: '',
  apellidos: '',
  correo: '',
  telefono: '',
  descripcion: '',
}

// Solo letras (con tildes, ü y ñ) y espacios entre palabras: "María José"
const SOLO_LETRAS = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+( [A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+)*$/
const NO_LETRA = /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/g
const NO_DIGITO = /\D/g
// usuario@dominio.ext (extensión de 2 letras o más, sin espacios)
const CORREO_VALIDO = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/

// ---------- Filtros de escritura: impiden ingresar caracteres no permitidos ----------
export function filtrarLetras(valor, maximo) {
  return String(valor ?? '').replace(NO_LETRA, '').replace(/ {2,}/g, ' ').trimStart().slice(0, maximo)
}

export function filtrarDigitos(valor, maximo) {
  return String(valor ?? '').replace(NO_DIGITO, '').slice(0, maximo)
}

// ¿El usuario intentó escribir algo que no es letra / número? (para avisarle)
export function contieneNoLetras(valor) {
  return /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ ]/.test(String(valor ?? ''))
}

export function contieneNoDigitos(valor) {
  return /\D/.test(String(valor ?? ''))
}

// ---------- Validación de cada campo ----------
function validarNombrePropio(valor, mensajes, maximo) {
  const texto = String(valor ?? '').trim()

  if (texto === '') return mensajes.vacio
  if (texto.length > maximo) return mensajes.largo
  if (!SOLO_LETRAS.test(texto)) return mensajes.letras
  return null
}

const MENSAJES_NOMBRE = {
  vacio: 'El nombre es obligatorio.',
  largo: `El nombre admite máximo ${LIMITES_CONTACTO.nombre} caracteres.`,
  letras: 'El nombre solo puede contener letras.',
}

const MENSAJES_APELLIDOS = {
  vacio: 'Los apellidos son obligatorios.',
  largo: `Los apellidos admiten máximo ${LIMITES_CONTACTO.apellidos} caracteres.`,
  letras: 'Los apellidos solo pueden contener letras.',
}

function validarCorreo(valor) {
  const texto = String(valor ?? '').trim()

  if (texto === '') return 'El correo es obligatorio.'
  if (texto.length > LIMITES_CONTACTO.correo) return `El correo admite máximo ${LIMITES_CONTACTO.correo} caracteres.`
  if (!CORREO_VALIDO.test(texto)) return 'Escribe un correo válido, por ejemplo nombre@correo.com.'
  return null
}

function validarTelefono(valor) {
  const texto = String(valor ?? '').trim()
  const { telefonoMin, telefonoMax } = LIMITES_CONTACTO

  if (texto === '') return 'El teléfono es obligatorio.'
  if (!/^\d+$/.test(texto)) return 'El teléfono solo puede contener números.'
  if (texto.length < telefonoMin || texto.length > telefonoMax) {
    return `El teléfono debe tener entre ${telefonoMin} y ${telefonoMax} dígitos.`
  }
  return null
}

function validarDescripcion(valor) {
  const texto = String(valor ?? '').trim()
  const { descripcionMin, descripcionMax } = LIMITES_CONTACTO

  if (texto === '') return 'Cuéntanos brevemente tu proyecto o necesidad.'
  if (texto.length < descripcionMin) return `La descripción debe tener al menos ${descripcionMin} caracteres.`
  if (texto.length > descripcionMax) return `La descripción admite máximo ${descripcionMax} caracteres.`
  return null
}

// Cada campo con su función de validación
const VALIDADORES = {
  nombre: (valor) => validarNombrePropio(valor, MENSAJES_NOMBRE, LIMITES_CONTACTO.nombre),
  apellidos: (valor) => validarNombrePropio(valor, MENSAJES_APELLIDOS, LIMITES_CONTACTO.apellidos),
  correo: validarCorreo,
  telefono: validarTelefono,
  descripcion: validarDescripcion,
}

export function validarCampoContacto(campo, valor) {
  return VALIDADORES[campo]?.(valor) ?? null
}

/**
 * Valida todo el formulario.
 * @returns {object} { campo: 'mensaje' }. Si está vacío, los datos son válidos.
 */
export function validarContacto(valores) {
  return Object.keys(VALIDADORES).reduce((errores, campo) => {
    const error = validarCampoContacto(campo, valores?.[campo])
    if (error) errores[campo] = error
    return errores
  }, {})
}

// Datos listos para enviar: sin espacios sobrantes y correo en minúsculas
export function normalizarContacto(valores) {
  return {
    nombre: String(valores.nombre ?? '').trim(),
    apellidos: String(valores.apellidos ?? '').trim(),
    correo: String(valores.correo ?? '').trim().toLowerCase(),
    telefono: String(valores.telefono ?? '').trim(),
    descripcion: String(valores.descripcion ?? '').trim(),
  }
}
