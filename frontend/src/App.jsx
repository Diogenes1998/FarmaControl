import { useEffect, useRef, useState } from 'react'

import Encabezado from './components/layout/Encabezado.jsx'
import NavegacionPrincipal from './components/layout/NavegacionPrincipal.jsx'
import EstadoConexion from './components/layout/EstadoConexion.jsx'
import PiePagina from './components/layout/PiePagina.jsx'
import PanelMetricas from './components/dashboard/PanelMetricas.jsx'
import TablaInventario from './components/inventario/TablaInventario.jsx'
import VistaRecepcion from './components/recepcion/VistaRecepcion.jsx'
import VistaLotes from './components/recepcion/VistaLotes.jsx'
import Aviso from './components/ui/Aviso.jsx'
import VistaPresentacion from './components/presentacion/VistaPresentacion.jsx'
import VistaProductos from './components/productos/VistaProductos.jsx'
import VistaStack from './components/stack/VistaStack.jsx'
import VistaContacto from './components/contacto/VistaContacto.jsx'
import VistaPropuesta from './components/propuesta/VistaPropuesta.jsx'

import { useDatosServidor } from './hooks/useDatosServidor.js'
import { useNavegacion } from './hooks/useNavegacion.js'
import { VISTAS } from './data/vistas.js'
import { api, mensajeDeError } from './servicios/api.js'
import { crearArchivoRespaldo } from './utils/almacenamiento.js'
import { descargarArchivo } from './utils/descargarArchivo.js'
import { agruparLotesDisponibles } from './utils/lotesInventario.js'
import { pluralizar } from './utils/texto.js'
import {
  FILTROS_INICIALES,
  filtrarMedicamentos,
  hayFiltrosActivos,
} from './utils/filtros.js'
import { contarPendientes } from './utils/recepcion/lotes.js'

// Tiempo de espera antes de guardar un borrador (agrupa varias teclas en una petición)
const ESPERA_GUARDADO_MS = 700

function App() {
  // ---------- ESTADO ----------
  const { medicamentos, actas, lotes, conexion, recargar, reintentar, setActas } =
    useDatosServidor()

  // La vista actual vive en NavegacionContext (useContext): el navbar, los CTA
  // y el footer la cambian sin pasar props. Se abre en "Inicio".
  const { vista, irA } = useNavegacion()
  const [aviso, setAviso] = useState(null)
  const [filtros, setFiltros] = useState(FILTROS_INICIALES)

  // Borradores con cambios aún no enviados: id → { temporizador, acta }
  const guardadosPendientes = useRef(new Map())

  // ---------- ESTADO DERIVADO ----------
  // Lotes disponibles de cada medicamento (FEFO): alimentan Lote, Vencimiento e INVIMA
  const lotesPorMedicamento = agruparLotesDisponibles(lotes)
  const medicamentosFiltrados = filtrarMedicamentos(medicamentos, filtros, lotesPorMedicamento)
  const filtrosActivos = hayFiltrosActivos(filtros)
  const lotesPendientes = contarPendientes(lotes)

  // Si se cierra la pestaña con un borrador sin enviar, se envía en ese momento
  useEffect(() => {
    const pendientes = guardadosPendientes.current

    function enviarPendientes() {
      pendientes.forEach(({ acta }) => api.enviarAlSalir(`/recepciones/actas/${acta.id}`, acta))
    }

    window.addEventListener('pagehide', enviarPendientes)
    return () => window.removeEventListener('pagehide', enviarPendientes)
  }, [])

  function mostrarError(error) {
    setAviso({ tipo: 'error', mensaje: mensajeDeError(error) })
  }

  // Al cambiar de vista se cierra el aviso de la vista anterior
  useEffect(() => {
    setAviso(null)
  }, [vista])

  function cambiarVista(nuevaVista) {
    irA(nuevaVista)
  }

  function limpiarFiltros() {
    setFiltros(FILTROS_INICIALES)
  }

  // Copia legible de los datos (el respaldo oficial se hace desde MySQL)
  function exportarRespaldo() {
    const { nombreArchivo, contenido } = crearArchivoRespaldo(medicamentos, { actas, lotes })
    descargarArchivo(nombreArchivo, contenido)
  }

  // ---------- ACCIONES: ACTAS DE RECEPCIÓN ----------
  async function crearActaRecepcion() {
    try {
      const nueva = await api.crear('/recepciones/actas')
      setActas((anteriores) => [...anteriores, nueva])
      setAviso(null)
      return nueva.id
    } catch (error) {
      mostrarError(error)
      return null
    }
  }

  async function enviarBorrador(acta) {
    guardadosPendientes.current.delete(acta.id)

    try {
      await api.actualizar(`/recepciones/actas/${acta.id}`, acta)
    } catch (error) {
      mostrarError(error)
    }
  }

  function cancelarGuardadoPendiente(id) {
    clearTimeout(guardadosPendientes.current.get(id)?.temporizador)
    guardadosPendientes.current.delete(id)
  }

  // La pantalla se actualiza al instante; el envío al servidor espera a que
  // el usuario deje de escribir (así no se hace una petición por cada tecla)
  function actualizarActa(actaActualizada) {
    setActas((anteriores) =>
      anteriores.map((acta) =>
        acta.id === actaActualizada.id && acta.estado === 'borrador' ? actaActualizada : acta
      )
    )

    cancelarGuardadoPendiente(actaActualizada.id)
    guardadosPendientes.current.set(actaActualizada.id, {
      acta: actaActualizada,
      temporizador: setTimeout(() => enviarBorrador(actaActualizada), ESPERA_GUARDADO_MS),
    })
  }

  async function eliminarActa(id) {
    cancelarGuardadoPendiente(id)

    try {
      await api.eliminar(`/recepciones/actas/${id}`)
      setActas((anteriores) => anteriores.filter((acta) => acta.id !== id))
      setAviso({ tipo: 'info', mensaje: `Se eliminó el borrador ${id}.` })
      return true
    } catch (error) {
      mostrarError(error)
      return false
    }
  }

  // El servidor guarda la última versión, valida, evalúa y aplica todo en una transacción.
  // Lo aprobado entra al inventario y sus lotes alimentan Lote, Vencimiento e INVIMA.
  async function cerrarActaRecepcion(id) {
    const acta = actas.find((actual) => actual.id === id)
    if (!acta || acta.estado !== 'borrador') return false

    cancelarGuardadoPendiente(id)

    try {
      const cerrada = await api.crear(`/recepciones/actas/${id}/cerrar`, acta)
      await recargar() // el cierre cambió actas, lotes e inventario

      const { aprobado, cuarentena, rechazado } = cerrada.resumen
      setAviso({
        tipo: cuarentena + rechazado > 0 ? 'info' : 'exito',
        mensaje: `Se cerró el acta ${id}. Aprobados: ${aprobado} (ya están en el inventario con su lote, vencimiento e INVIMA) · En cuarentena: ${cuarentena} · Rechazados: ${rechazado}.${
          cuarentena + rechazado > 0 ? ' Gestiona los bloqueados en “Lotes y no conformes”.' : ''
        }`,
      })
      return true
    } catch (error) {
      mostrarError(error)
      return false
    }
  }

  // ---------- ACCIONES: LOTES ----------
  // Plantilla común: llama a la API, recarga los datos y muestra el aviso
  async function accionSobreLote(id, ruta, datos, crearMensaje) {
    try {
      const lote = await api.crear(`/recepciones/lotes/${id}/${ruta}`, datos)
      await recargar()
      setAviso(crearMensaje(lote))
      return true
    } catch (error) {
      mostrarError(error)
      return false
    }
  }

  function liberarLote(id, datos) {
    return accionSobreLote(id, 'liberar', datos, (lote) => ({
      tipo: 'exito',
      mensaje: `Se liberó el lote ${lote.lote} de ${lote.nombreProducto}: ${pluralizar(
        lote.cajas,
        'caja sumada',
        'cajas sumadas'
      )} al inventario.`,
    }))
  }

  function rechazarLote(id, datos) {
    return accionSobreLote(id, 'rechazar', datos, (lote) => ({
      tipo: 'info',
      mensaje: `Se rechazó el lote ${lote.lote}. Registra su disposición final (devolución o destrucción).`,
    }))
  }

  function disponerLote(id, datos) {
    return accionSobreLote(id, 'disposicion', datos, (lote) => ({
      tipo: 'exito',
      mensaje: `Se cerró la no conformidad del lote ${lote.lote} (${lote.nombreProducto}).`,
    }))
  }

  // ---------- INTERFAZ ----------
  const conectado = conexion.estado === 'listo'
  // Las vistas públicas (inicio, stack, chat, propuesta) funcionan aunque MySQL no responda
  const faltanDatos = VISTAS[vista].requiereDatos && !conectado

  return (
    <div className="min-h-screen flex flex-col bg-farma-fondo">
      <Encabezado estadoConexion={conexion.estado} />
      <NavegacionPrincipal vista={vista} alCambiarVista={cambiarVista} pendientes={lotesPendientes} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 space-y-6 print:max-w-none print:p-0">
        {faltanDatos ? (
          <EstadoConexion estado={conexion.estado} error={conexion.error} alReintentar={reintentar} />
        ) : (
          <>
            {aviso && (
              <div className="print:hidden">
                <Aviso tipo={aviso.tipo} mensaje={aviso.mensaje} alCerrar={() => setAviso(null)} />
              </div>
            )}

            {vista === 'inicio' && <VistaPresentacion />}

            {vista === 'productos' && <VistaProductos medicamentos={medicamentos} lotes={lotes} />}

            {vista === 'stack' && <VistaStack />}

            {vista === 'contacto' && <VistaContacto />}

            {vista === 'propuesta' && <VistaPropuesta />}

            {vista === 'recepcion' && (
              <VistaRecepcion
                actas={actas}
                medicamentos={medicamentos}
                alCrearActa={crearActaRecepcion}
                alActualizarActa={actualizarActa}
                alEliminarActa={eliminarActa}
                alCerrarActa={cerrarActaRecepcion}
              />
            )}

            {/* Inventario: solo consulta, a todo el ancho. Los ingresos se hacen en Recepción técnica */}
            {vista === 'inventario' && (
              <>
                <PanelMetricas
                  medicamentos={medicamentos}
                  filtros={filtros}
                  alCambiarFiltros={setFiltros}
                  alLimpiarFiltros={limpiarFiltros}
                />

                <div id="seccion-inventario" className="scroll-mt-6">
                  <TablaInventario
                    medicamentos={medicamentosFiltrados}
                    lotesPorMedicamento={lotesPorMedicamento}
                    totalRegistrados={medicamentos.length}
                    filtrosActivos={filtrosActivos}
                    alLimpiarFiltros={limpiarFiltros}
                    alIrARecepcion={() => cambiarVista('recepcion')}
                  />
                </div>
              </>
            )}

            {vista === 'lotes' && (
              <VistaLotes
                lotes={lotes}
                medicamentos={medicamentos}
                alLiberar={liberarLote}
                alRechazar={rechazarLote}
                alDisponer={disponerLote}
              />
            )}
          </>
        )}
      </main>

      <PiePagina alExportarRespaldo={conectado && medicamentos.length + actas.length > 0 ? exportarRespaldo : null} />
    </div>
  )
}

export default App
