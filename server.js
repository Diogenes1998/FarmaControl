// Variables de entorno (.env) ANTES de leer la configuración de MySQL y Gemini
const { cargarEntorno } = require('./config/entorno');
cargarEntorno();

const express = require('express');
const path = require('path');

const productosRoutes = require('./routes/productosRoutes');
const inventarioRoutes = require('./routes/inventarioRoutes');
const recepcionesRoutes = require('./routes/recepcionesRoutes');
const chatRoutes = require('./routes/chatRoutes');
const contactoRoutes = require('./routes/contactoRoutes');
const { manejarErrores, rutaNoEncontrada } = require('./middleware/errores');
const { verificarConexion } = require('./config/verificarConexion');
const { leerConfiguracion } = require('./servicios/ia/configuracionIA');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware (1 MB alcanza para actas con muchos ítems)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// FarmaControl (React compilado con "npm run build" dentro de frontend/)
app.use('/inventario', express.static(path.join(__dirname, 'frontend', 'dist')));

// Rutas API
app.use('/api/productos', productosRoutes); // la API original, solo lectura
app.use('/api/inventario', inventarioRoutes); // inventario en el formato de FarmaControl
app.use('/api/recepciones', recepcionesRoutes); // actas, lotes y no conformidades
app.use('/api/chat', chatRoutes); // asistente con IA (Google Gemini)
app.use('/api/contacto', contactoRoutes); // formulario de contacto
app.use('/api', rutaNoEncontrada);

// Ruta principal: lleva a la aplicación compilada
app.get('/', (req, res) => {
  res.redirect('/inventario/');
});

// Manejo de errores (siempre al final)
app.use(manejarErrores);

// Iniciar servidor
app.listen(PORT, async () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`FarmaControl: http://localhost:${PORT}/inventario/`);

  const ia = leerConfiguracion();
  if (ia.apiKey) {
    console.log(`✔ Asistente con IA listo (modelo ${ia.modelo}).`);
  } else {
    console.warn('⚠ Falta GEMINI_API_KEY en .env: el chat con IA responderá con un aviso de configuración.');
  }

  // Prueba MySQL al arrancar y muestra en la terminal qué falta, si algo falla
  await verificarConexion();
});
