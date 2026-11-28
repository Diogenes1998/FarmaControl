// API de recepción técnica: actas, ítems, lotes y su trazabilidad.
// Las operaciones que tocan varias tablas se hacen en una TRANSACCIÓN:
// o se guarda todo, o no se guarda nada.
const { SQL } = require('../servicios/consultas');
const { pool, consultar, enTransaccion } = require('../servicios/baseDatos');
const { leerMedicamentos, incorporarAlInventario } = require('../servicios/inventarioServicio');
const { cargarReglas } = require('../servicios/reglasCompartidas');
const {
  codigoActa,
  desdeFechaHoraLocal,
  filaAActa,
  filaALote,
  numeroDeItem,
  parsearCodigo,
  recortar,
} = require('../servicios/serializadores');
const { ErrorHttp } = require('../middleware/errores');

const MAXIMO_ITEMS_POR_ACTA = 200;

const ESTADO_LOTE_POR_DICTAMEN = {
  aprobado: 'disponible',
  cuarentena: 'cuarentena',
  rechazado: 'rechazado',
};

// ============================================================
// AUXILIARES
// ============================================================

function idDesdeCodigo(codigo, prefijo, nombre) {
  const id = parsearCodigo(codigo, prefijo);
  if (!id) throw new ErrorHttp(400, `Código de ${nombre} inválido: ${codigo}`);
  return id;
}

// Lee un acta completa (encabezado + ítems) en el formato de React
async function leerActa(conexion, id) {
  const [fila] = await consultar(conexion, SQL.obtenerActa, [id]);
  if (!fila) return null;

  const items = await consultar(conexion, SQL.listarItemsDeActa, [id]);
  return filaAActa(fila, items);
}

// Bloquea el acta y verifica que siga siendo borrador
async function bloquearBorrador(conexion, id) {
  const [fila] = await consultar(conexion, SQL.obtenerActaBloqueo, [id]);

  if (!fila) throw new ErrorHttp(404, `No existe el acta ${codigoActa(id)}.`);
  if (fila.estado !== 'borrador') {
    throw new ErrorHttp(409, `El acta ${codigoActa(id)} ya está cerrada y no se puede modificar.`);
  }

  return fila;
}

// Copia del ítem sin los campos que viven en columnas propias
function datosDeItem(item) {
  const datos = { ...item };
  delete datos.id;
  delete datos.medicamentoId;
  delete datos.evaluacion;
  return datos;
}

// Guarda encabezado e ítems de un borrador (reemplaza los ítems anteriores)
async function guardarContenidoBorrador(conexion, filaActa, cuerpo = {}) {
  const codigo = codigoActa(filaActa.id);
  const items = Array.isArray(cuerpo.items) ? cuerpo.items : [];

  if (items.length > MAXIMO_ITEMS_POR_ACTA) {
    throw new ErrorHttp(400, `Un acta admite máximo ${MAXIMO_ITEMS_POR_ACTA} ítems.`);
  }

  if (items.some((item) => item === null || typeof item !== 'object' || Array.isArray(item))) {
    throw new ErrorHttp(400, 'El acta contiene ítems con un formato inválido.');
  }

  // Si la fecha llega vacía o mal escrita, se conserva la que ya estaba guardada
  const fechaRecepcion = desdeFechaHoraLocal(cuerpo.fechaRecepcion) ?? filaActa.fecha_recepcion;

  await consultar(conexion, SQL.actualizarEncabezado, [
    fechaRecepcion,
    recortar(cuerpo.proveedor, 120),
    recortar(cuerpo.nit, 20),
    recortar(cuerpo.ordenCompra, 40),
    recortar(cuerpo.factura, 40),
    recortar(cuerpo.remision, 40),
    recortar(cuerpo.transportador, 80),
    recortar(cuerpo.responsableRecepcion, 80),
    recortar(cuerpo.directorTecnico, 80),
    filaActa.id,
  ]);

  // Solo se enlazan productos que existen (la llave foránea lo exige)
  const productos = await consultar(conexion, SQL.listarProductos);
  const idsProductos = new Set(productos.map((producto) => producto.id));

  // Conserva el número de cada ítem (ACT-0001-3 → 3); los que no traen uno válido van al final
  const numeros = items.map((item) => numeroDeItem(item.id, codigo));
  let siguiente = Math.max(0, ...numeros.filter(Boolean)) + 1;
  const usados = new Set();

  await consultar(conexion, SQL.eliminarItemsDeActa, [filaActa.id]);

  for (const [indice, item] of items.entries()) {
    let numero = numeros[indice];
    if (!numero || usados.has(numero)) numero = siguiente++;
    usados.add(numero);

    const productoId = parsearCodigo(item.medicamentoId, 'MED-');
    const cantidad = Number(item.cantidadRecibida);

    await consultar(conexion, SQL.insertarItem, [
      filaActa.id,
      numero,
      idsProductos.has(productoId) ? productoId : null,
      recortar(item.lote, 40),
      recortar(item.registroSanitario, 60),
      Number.isInteger(cantidad) ? cantidad : 0,
      JSON.stringify(datosDeItem(item)),
    ]);
  }
}

// Solo los campos esperados de las acciones sobre lotes
function leerDatosAccion(cuerpo = {}) {
  return {
    tipo: String(cuerpo.tipo ?? ''),
    soporte: recortar(cuerpo.soporte, 500),
    motivo: recortar(cuerpo.motivo, 500),
    responsable: recortar(cuerpo.responsable, 80),
  };
}

function verificarErrores(errores, mensajePorDefecto) {
  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(400, errores.general ?? mensajePorDefecto, errores);
  }
}

// ============================================================
// ACTAS
// ============================================================

// GET /api/recepciones/actas
async function listarActas(req, res) {
  const [actas, items] = await Promise.all([
    consultar(pool, SQL.listarActas),
    consultar(pool, SQL.listarItems),
  ]);

  res.json(actas.map((acta) => filaAActa(acta, items.filter((item) => item.acta_id === acta.id))));
}

// POST /api/recepciones/actas
async function crearActa(req, res) {
  const resultado = await consultar(pool, SQL.insertarActa, [new Date()]);
  res.status(201).json(await leerActa(pool, resultado.insertId));
}

// PUT /api/recepciones/actas/:codigo  (guardado automático del borrador)
async function guardarBorrador(req, res) {
  const id = idDesdeCodigo(req.params.codigo, 'ACT-', 'acta');

  const acta = await enTransaccion(async (conexion) => {
    const fila = await bloquearBorrador(conexion, id);
    await guardarContenidoBorrador(conexion, fila, req.body);
    return leerActa(conexion, id);
  });

  res.json(acta);
}

// DELETE /api/recepciones/actas/:codigo  (solo borradores)
async function eliminarActa(req, res) {
  const id = idDesdeCodigo(req.params.codigo, 'ACT-', 'acta');
  const resultado = await consultar(pool, SQL.eliminarBorrador, [id]);

  if (resultado.affectedRows === 0) {
    const existe = await leerActa(pool, id);
    throw existe
      ? new ErrorHttp(409, 'Un acta cerrada es un registro oficial: no se puede eliminar.')
      : new ErrorHttp(404, `No existe el acta ${req.params.codigo}.`);
  }

  res.status(204).end();
}

/**
 * POST /api/recepciones/actas/:codigo/cerrar
 * Recibe la última versión del borrador, la guarda, la VALIDA Y EVALÚA EN EL SERVIDOR
 * con las mismas reglas del frontend, crea los lotes y suma al inventario lo aprobado.
 */
async function cerrarActa(req, res) {
  const id = idDesdeCodigo(req.params.codigo, 'ACT-', 'acta');
  const reglas = await cargarReglas();

  // Paso 1 (transacción propia): guardar la última versión del borrador.
  // Así, si el cierre falla por datos incompletos, los cambios no se pierden.
  await enTransaccion(async (conexion) => {
    const filaActa = await bloquearBorrador(conexion, id);
    await guardarContenidoBorrador(conexion, filaActa, req.body);
  });

  // Paso 2 (transacción de cierre): todo o nada
  await enTransaccion(async (conexion) => {
    await bloquearBorrador(conexion, id);

    const acta = await leerActa(conexion, id);
    const medicamentos = await leerMedicamentos(conexion, { bloquear: true });

    // 1. Validación completa (no se confía en lo que validó el navegador)
    const problemas = reglas.validarCierreActa(acta, medicamentos);

    acta.items.forEach((item) => {
      const errores = reglas.validarItemRecepcion(reglas.valoresDesdeItem(item), { medicamentos });
      const primerError = Object.values(errores)[0];
      if (primerError) problemas.push(`Ítem ${item.id} (lote ${item.lote}): ${primerError}`);
    });

    if (problemas.length > 0) {
      throw new ErrorHttp(400, 'No se puede cerrar el acta: hay datos incompletos.', problemas);
    }

    // 2. Dictamen de cada ítem, con la fecha de RECEPCIÓN
    const fechaReferencia = reglas.obtenerFechaReferencia(acta);
    const filasItems = await consultar(conexion, SQL.listarItemsDeActa, [id]);
    const ahora = new Date();
    const resumen = { aprobado: 0, cuarentena: 0, rechazado: 0 };

    for (const item of acta.items) {
      const evaluacion = reglas.evaluarItem(item, { fechaReferencia });
      const estado = ESTADO_LOTE_POR_DICTAMEN[evaluacion.dictamen];
      const nombreProducto = reglas.obtenerNombreProducto(item, medicamentos);
      const filaItem = filasItems.find((fila) => fila.numero === numeroDeItem(item.id, acta.id));
      let productoId = parsearCodigo(item.medicamentoId, 'MED-');

      resumen[evaluacion.dictamen] += 1;

      // 3. Solo lo aprobado suma al inventario
      if (estado === 'disponible') {
        productoId = await incorporarAlInventario(conexion, medicamentos, reglas.normalizarTexto, {
          medicamentoId: item.medicamentoId,
          nuevoMedicamento: item.nuevoMedicamento,
          cajas: item.cantidadRecibida,
        });
      }

      await consultar(conexion, SQL.guardarEvaluacionItem, [
        JSON.stringify({ ...datosDeItem(item), nombreProducto }),
        JSON.stringify(evaluacion),
        productoId,
        filaItem.id,
      ]);

      // 4. Un lote por ítem, con su primer registro de trazabilidad
      const lote = await consultar(conexion, SQL.insertarLote, [
        id,
        filaItem.id,
        productoId,
        item.nuevoMedicamento ? JSON.stringify(item.nuevoMedicamento) : null,
        recortar(nombreProducto, 120),
        recortar(item.presentacion, 80),
        recortar(item.tipoProducto, 30),
        Boolean(item.requiereCadenaFrio),
        recortar(item.registroSanitario, 60),
        recortar(item.lote, 40),
        item.sinVencimiento ? null : recortar(item.vencimiento, 7),
        Boolean(item.sinVencimiento),
        item.cantidadRecibida,
        estado,
        evaluacion.dictamen,
        JSON.stringify(evaluacion.causales),
        evaluacion.reporteSanitario,
        ahora,
      ]);

      await consultar(conexion, SQL.insertarHistorial, [
        lote.insertId,
        ahora,
        `Ingreso por el acta ${acta.id}`,
        estado === 'disponible'
          ? 'Aprobado en recepción técnica: sumado al inventario.'
          : `Dictamen: ${evaluacion.dictamen}. Bloqueado: no suma al inventario.`,
        acta.directorTecnico,
      ]);
    }

    await consultar(conexion, SQL.marcarActaCerrada, [ahora, JSON.stringify(resumen), id]);
  });

  res.json(await leerActa(pool, id));
}

// ============================================================
// LOTES
// ============================================================

// GET /api/recepciones/lotes
async function listarLotes(req, res) {
  const [lotes, historial] = await Promise.all([
    consultar(pool, SQL.listarLotes),
    consultar(pool, SQL.listarHistorial),
  ]);

  res.json(lotes.map((lote) => filaALote(lote, historial.filter((entrada) => entrada.lote_id === lote.id))));
}

// Plantilla común: bloquea el lote, ejecuta la acción y devuelve el lote actualizado
async function operarSobreLote(req, res, accion) {
  const id = idDesdeCodigo(req.params.codigo, 'LOT-', 'lote');
  const reglas = await cargarReglas();
  const datos = leerDatosAccion(req.body);

  const loteActualizado = await enTransaccion(async (conexion) => {
    const [fila] = await consultar(conexion, SQL.obtenerLoteBloqueo, [id]);
    if (!fila) throw new ErrorHttp(404, `No existe el lote ${req.params.codigo}.`);

    const lote = filaALote(fila, await consultar(conexion, SQL.listarHistorialDeLote, [id]));
    const medicamentos = await leerMedicamentos(conexion, { bloquear: true });

    await accion({ conexion, id, lote, datos, reglas, medicamentos, ahora: new Date() });

    const [filaNueva] = await consultar(conexion, SQL.obtenerLoteBloqueo, [id]);
    return filaALote(filaNueva, await consultar(conexion, SQL.listarHistorialDeLote, [id]));
  });

  res.json(loteActualizado);
}

// Guarda el nuevo estado y la última entrada del historial calculados por las reglas compartidas
async function persistirCambioLote(conexion, id, loteNuevo, ahora) {
  const entrada = loteNuevo.historial[loteNuevo.historial.length - 1];

  await consultar(conexion, SQL.actualizarEstadoLote, [
    loteNuevo.estado,
    parsearCodigo(loteNuevo.medicamentoId, 'MED-'),
    loteNuevo.disposicion ? JSON.stringify(loteNuevo.disposicion) : null,
    id,
  ]);

  await consultar(conexion, SQL.insertarHistorial, [
    id,
    ahora,
    entrada.accion,
    entrada.detalle,
    entrada.responsable,
  ]);
}

// POST /api/recepciones/lotes/:codigo/liberar
function liberarLote(req, res) {
  return operarSobreLote(req, res, async ({ conexion, id, lote, datos, reglas, medicamentos, ahora }) => {
    verificarErrores(
      reglas.validarLiberacion(lote, datos, { medicamentos, ahora }),
      'Revisa los datos de la liberación.'
    );

    const productoId = await incorporarAlInventario(conexion, medicamentos, reglas.normalizarTexto, {
      medicamentoId: lote.medicamentoId,
      nuevoMedicamento: lote.nuevoMedicamento,
      cajas: lote.cajas,
    });

    await consultar(conexion, SQL.actualizarEstadoLote, ['disponible', productoId, null, id]);
    await consultar(conexion, SQL.insertarHistorial, [
      id,
      ahora,
      'Liberado de cuarentena',
      datos.soporte,
      datos.responsable,
    ]);
  });
}

// POST /api/recepciones/lotes/:codigo/rechazar
function rechazarLote(req, res) {
  return operarSobreLote(req, res, async ({ conexion, id, lote, datos, reglas, ahora }) => {
    verificarErrores(reglas.validarRechazo(lote, datos), 'Revisa los datos del rechazo.');
    await persistirCambioLote(conexion, id, reglas.rechazarLote(lote, datos, ahora), ahora);
  });
}

// POST /api/recepciones/lotes/:codigo/disposicion
function registrarDisposicion(req, res) {
  return operarSobreLote(req, res, async ({ conexion, id, lote, datos, reglas, ahora }) => {
    verificarErrores(reglas.validarDisposicion(lote, datos), 'Revisa los datos de la disposición.');
    await persistirCambioLote(conexion, id, reglas.registrarDisposicion(lote, datos, ahora), ahora);
  });
}

module.exports = {
  listarActas,
  crearActa,
  guardarBorrador,
  eliminarActa,
  cerrarActa,
  listarLotes,
  liberarLote,
  rechazarLote,
  registrarDisposicion,
};
