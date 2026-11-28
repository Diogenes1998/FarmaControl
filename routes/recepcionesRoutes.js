const express = require('express');

const controlador = require('../controllers/recepcionesController');
const { envolver } = require('../middleware/errores');

const router = express.Router();

// Actas de recepción técnica
router.get('/actas', envolver(controlador.listarActas));
router.post('/actas', envolver(controlador.crearActa));
router.put('/actas/:codigo', envolver(controlador.guardarBorrador));
router.delete('/actas/:codigo', envolver(controlador.eliminarActa));
router.post('/actas/:codigo/cerrar', envolver(controlador.cerrarActa));

// Lotes y no conformidades
router.get('/lotes', envolver(controlador.listarLotes));
router.post('/lotes/:codigo/liberar', envolver(controlador.liberarLote));
router.post('/lotes/:codigo/rechazar', envolver(controlador.rechazarLote));
router.post('/lotes/:codigo/disposicion', envolver(controlador.registrarDisposicion));

module.exports = router;
