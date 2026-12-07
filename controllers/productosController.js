const db = require('../config/db');

// API original de productos: SOLO LECTURA.
// Crear productos o sumar cajas se hace únicamente por Recepción técnica
// (controllers/recepcionesController.js), donde cada lote se valida y se evalúa.

// Obtener todos los productos
const obtenerProductos = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM productos');

    res.json(rows);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      mensaje: 'Error al obtener productos'
    });
  }
};

module.exports = {
  obtenerProductos
};
