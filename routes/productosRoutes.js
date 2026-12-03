const express = require('express');
const router = express.Router();

const { obtenerProductos } = require('../controllers/productosController');

// La API original queda SOLO DE LECTURA.
// Desde la Etapa 11, un producto solo entra al inventario (o suma cajas) al
// cerrar un acta de Recepción técnica o al liberar un lote de cuarentena
// (ver /api/recepciones). Por eso aquí ya no existe POST: si alguien lo
// intenta, Express responde con un 404 en JSON (middleware/errores.js).

// GET productos
router.get('/', obtenerProductos);

module.exports = router;
