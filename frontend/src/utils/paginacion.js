// ============================================================
// PAGINACIÓN DEL CATÁLOGO
// Funciones puras (sin React) para poder probarlas por separado.
// ============================================================

// Cuántas páginas hay (mínimo 1, aunque la lista esté vacía)
export function totalPaginas(cantidad, porPagina) {
  return Math.max(1, Math.ceil(cantidad / porPagina))
}

// Mantiene la página dentro del rango válido
export function ajustarPagina(pagina, cantidad, porPagina) {
  return Math.min(Math.max(1, pagina), totalPaginas(cantidad, porPagina))
}

/**
 * Devuelve los elementos de una página y el rango mostrado.
 * @returns {{ elementos: Array, desde: number, hasta: number, pagina: number, paginas: number }}
 */
export function paginar(lista, pagina, porPagina) {
  const paginaValida = ajustarPagina(pagina, lista.length, porPagina)
  const inicio = (paginaValida - 1) * porPagina
  const elementos = lista.slice(inicio, inicio + porPagina)

  return {
    elementos,
    desde: elementos.length === 0 ? 0 : inicio + 1,
    hasta: inicio + elementos.length,
    pagina: paginaValida,
    paginas: totalPaginas(lista.length, porPagina),
  }
}
