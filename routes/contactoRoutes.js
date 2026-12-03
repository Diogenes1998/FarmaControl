const express = require('express');

const controlador = require('../controllers/contactoController');
const { envolver } = require('../middleware/errores');
const { crearLimitador } = require('../middleware/limitador');

const router = express.Router();

// Evita envíos repetidos del formulario (máximo 5 por minuto)
const limitarEnvios = crearLimitador({
  maximo: 5,
  ventanaMs: 60 * 1000,
  mensaje: 'Ya enviaste varias solicitudes seguidas.',
});

router.post('/', limitarEnvios, envolver(controlador.registrar));

module.exports = router;
