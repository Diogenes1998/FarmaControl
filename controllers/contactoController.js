// ============================================================
// FORMULARIO DE CONTACTO
// El servidor vuelve a validar con las MISMAS reglas del formulario
// (frontend/src/utils/validacionContacto.js) y guarda la solicitud en MySQL.
// ============================================================
const { pool } = require('../servicios/baseDatos');
const { importarDesdeFrontend } = require('../servicios/reglasCompartidas');
const { ErrorHttp } = require('../middleware/errores');

const CREAR_TABLA = `CREATE TABLE IF NOT EXISTS solicitudes_contacto (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(20) NOT NULL,
  apellidos VARCHAR(20) NOT NULL,
  correo VARCHAR(100) NOT NULL,
  telefono VARCHAR(15) NOT NULL,
  descripcion VARCHAR(500) NOT NULL,
  fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
)`;

let tablaLista = false;

// Crea la tabla la primera vez (así no hace falta ejecutar otro script SQL)
async function asegurarTabla() {
  if (tablaLista) return;
  await pool.query(CREAR_TABLA);
  tablaLista = true;
}

// POST /api/contacto
async function registrar(req, res) {
  const { validarContacto, normalizarContacto } = await importarDesdeFrontend('utils/validacionContacto.js');

  const datos = normalizarContacto(req.body ?? {});
  const errores = validarContacto(datos);

  if (Object.keys(errores).length > 0) {
    throw new ErrorHttp(400, 'Revisa los datos del formulario.', Object.values(errores));
  }

  await asegurarTabla();
  const [resultado] = await pool.query(
    'INSERT INTO solicitudes_contacto (nombre, apellidos, correo, telefono, descripcion) VALUES (?, ?, ?, ?, ?)',
    [datos.nombre, datos.apellidos, datos.correo, datos.telefono, datos.descripcion]
  );

  const radicado = `SOL-${String(resultado.insertId).padStart(4, '0')}`;
  res.status(201).json({ radicado, mensaje: 'Solicitud recibida.' });
}

module.exports = { registrar };
