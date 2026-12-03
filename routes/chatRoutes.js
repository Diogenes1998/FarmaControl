const express = require('express');

const controlador = require('../controllers/chatController');
const { envolver } = require('../middleware/errores');
const { crearLimitador } = require('../middleware/limitador');

const router = express.Router();

// Máximo 15 mensajes por minuto por usuario (protege la cuota gratuita de Gemini)
const limitarMensajes = crearLimitador({
  maximo: 15,
  ventanaMs: 60 * 1000,
  mensaje: 'Estás enviando mensajes muy rápido.',
});

router.get('/estado', controlador.estado);
router.post('/', limitarMensajes, envolver(controlador.conversar));

module.exports = router;
