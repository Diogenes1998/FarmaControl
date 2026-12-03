// ============================================================
// PERSISTENCIA DEL HISTORIAL DEL CHAT (localStorage)
// Al recargar la página, la conversación se recupera desde aquí.
// Todas las lecturas y escrituras van en try/catch: en modo privado o con
// el almacenamiento bloqueado, el chat sigue funcionando (solo no se guarda).
// ============================================================

export const CLAVE_CHAT = 'farmacontrol_chat'

// Máximo de mensajes guardados en el navegador (no confundir con los que se envían a la IA)
export const MAXIMO_MENSAJES_GUARDADOS = 60

const ROLES = ['usuario', 'asistente']

function esMensajeValido(mensaje) {
  return (
    mensaje !== null &&
    typeof mensaje === 'object' &&
    typeof mensaje.id === 'string' &&
    ROLES.includes(mensaje.rol) &&
    typeof mensaje.texto === 'string' &&
    mensaje.texto.trim() !== ''
  )
}

// Convierte el texto guardado en un arreglo de mensajes (o [] si está dañado)
export function interpretarHistorial(texto) {
  try {
    const datos = JSON.parse(texto)
    const mensajes = Array.isArray(datos?.mensajes) ? datos.mensajes : []
    return mensajes.filter(esMensajeValido)
  } catch {
    return []
  }
}

export function cargarHistorial() {
  try {
    const texto = window.localStorage.getItem(CLAVE_CHAT)
    return texto ? interpretarHistorial(texto) : []
  } catch {
    return []
  }
}

export function guardarHistorial(mensajes) {
  try {
    const recientes = mensajes.slice(-MAXIMO_MENSAJES_GUARDADOS)
    window.localStorage.setItem(CLAVE_CHAT, JSON.stringify({ version: 1, mensajes: recientes }))
    return true
  } catch {
    return false
  }
}

export function borrarHistorialGuardado() {
  try {
    window.localStorage.removeItem(CLAVE_CHAT)
  } catch {
    // Sin acceso al almacenamiento: no hay nada que borrar
  }
}

let contador = 0

export function crearMensaje(rol, texto) {
  contador += 1
  return {
    id: `${Date.now().toString(36)}-${contador}`,
    rol,
    texto,
    fecha: new Date().toISOString(),
  }
}
