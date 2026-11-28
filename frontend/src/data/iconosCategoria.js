// Ícono ilustrativo por categoría de producto (catálogo y detalle)
const ICONOS_CATEGORIA = {
  Analgésico: '💊',
  Antibiótico: '🦠',
  Antiinflamatorio: '🩹',
  Antihistamínico: '🤧',
  Antihipertensivo: '❤️',
  Antidiabético: '🩸',
  Gastrointestinal: '🫃',
  Respiratorio: '🫁',
  'Vitaminas y suplementos': '🍊',
  Otro: '🧰',
}

export function iconoCategoria(categoria) {
  return ICONOS_CATEGORIA[categoria] ?? '💊'
}
