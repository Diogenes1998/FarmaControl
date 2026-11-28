import { describe, it, expect } from 'vitest'

import { ajustarPagina, paginar, totalPaginas } from './paginacion.js'

const DOCE = Array.from({ length: 12 }, (_, indice) => indice + 1)

describe('paginación de 10 elementos', () => {
  it('la primera página carga los 10 primeros', () => {
    const resultado = paginar(DOCE, 1, 10)
    expect(resultado.elementos).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(resultado.desde).toBe(1)
    expect(resultado.hasta).toBe(10)
    expect(resultado.paginas).toBe(2)
  })

  it('la segunda página trae el resto', () => {
    const resultado = paginar(DOCE, 2, 10)
    expect(resultado.elementos).toEqual([11, 12])
    expect(resultado.desde).toBe(11)
  })

  it('ajusta páginas fuera de rango', () => {
    expect(ajustarPagina(9, 12, 10)).toBe(2)
    expect(ajustarPagina(0, 12, 10)).toBe(1)
  })

  it('una lista vacía tiene 1 página sin elementos', () => {
    expect(totalPaginas(0, 10)).toBe(1)
    expect(paginar([], 1, 10).desde).toBe(0)
  })
})
