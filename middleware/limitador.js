// ============================================================
// LIMITADOR DE PETICIONES (en memoria)
// Evita que alguien gaste la cuota gratuita de Gemini enviando cientos de
// mensajes seguidos. Cuenta las peticiones de cada IP en una ventana de tiempo.
// ============================================================

function crearLimitador({ maximo, ventanaMs, mensaje }) {
  const registros = new Map(); // ip → [marcas de tiempo]

  return function limitador(req, res, next) {
    const ahora = Date.now();
    const ip = req.ip ?? 'desconocida';
    const recientes = (registros.get(ip) ?? []).filter((marca) => ahora - marca < ventanaMs);

    if (recientes.length >= maximo) {
      const esperaSegundos = Math.ceil((ventanaMs - (ahora - recientes[0])) / 1000);
      res.set('Retry-After', String(esperaSegundos));
      return res.status(429).json({ mensaje: `${mensaje} Intenta de nuevo en ${esperaSegundos} s.` });
    }

    recientes.push(ahora);
    registros.set(ip, recientes);
    return next();
  };
}

module.exports = { crearLimitador };
