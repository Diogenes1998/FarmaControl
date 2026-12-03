import { describe, it, expect } from 'vitest'

import {
  CONTACTO_VACIO,
  filtrarDigitos,
  filtrarLetras,
  normalizarContacto,
  validarContacto,
} from './validacionContacto.js'

const VALIDO = {
  nombre: 'María José',
  apellidos: 'Peña Ríos',
  correo: 'maria@correo.com',
  telefono: '3001234567',
  descripcion: 'Quiero implementar FarmaControl en mi droguería.',
}

describe('validarContacto', () => {
  it('acepta un formulario completo y correcto', () => {
    expect(Object.keys(validarContacto(VALIDO))).toHaveLength(0)
  })

  it('exige todos los campos', () => {
    const errores = validarContacto(CONTACTO_VACIO)
    expect(Object.keys(errores)).toHaveLength(5)
    expect(errores.apellidos).toBe('Los apellidos son obligatorios.')
  })

  it('nombre y apellidos: solo letras (con tildes y ñ) y máximo 20', () => {
    expect(validarContacto({ ...VALIDO, nombre: 'Ana2' }).nombre).toMatch(/solo puede contener letras/)
    expect(validarContacto({ ...VALIDO, apellidos: 'Muñoz-Díaz' }).apellidos).toMatch(/solo pueden contener letras/)
    expect(validarContacto({ ...VALIDO, nombre: 'A'.repeat(21) }).nombre).toMatch(/máximo 20/)
    expect(validarContacto({ ...VALIDO, nombre: 'Ñandú Úrsula' }).nombre).toBe(undefined)
  })

  it('correo: rechaza formatos inválidos', () => {
    ;['maria', 'maria@', 'maria@correo', 'maria correo@x.com', '@correo.com'].forEach((correo) => {
      expect(validarContacto({ ...VALIDO, correo }).correo).toMatch(/correo válido/)
    })
    expect(validarContacto({ ...VALIDO, correo: 'ana.p@uniajc.edu.co' }).correo).toBe(undefined)
  })

  it('teléfono: solo números, de 7 a 10 dígitos', () => {
    expect(validarContacto({ ...VALIDO, telefono: '300-123' }).telefono).toMatch(/solo puede contener números/)
    expect(validarContacto({ ...VALIDO, telefono: '123456' }).telefono).toMatch(/entre 7 y 10/)
    expect(validarContacto({ ...VALIDO, telefono: '6021234' }).telefono).toBe(undefined)
  })

  it('descripción: obligatoria y de al menos 10 caracteres', () => {
    expect(validarContacto({ ...VALIDO, descripcion: 'corto' }).descripcion).toMatch(/al menos 10/)
  })
})

describe('filtros de escritura', () => {
  it('filtrarLetras quita números y símbolos y corta en el máximo', () => {
    expect(filtrarLetras('Ana123!', 20)).toBe('Ana')
    expect(filtrarLetras('José  Luis', 20)).toBe('José Luis')
    expect(filtrarLetras('A'.repeat(25), 20)).toHaveLength(20)
  })

  it('filtrarDigitos deja solo números', () => {
    expect(filtrarDigitos('(300) 123-45', 10)).toBe('30012345')
  })

  it('normalizarContacto recorta espacios y pasa el correo a minúsculas', () => {
    expect(normalizarContacto({ ...VALIDO, nombre: '  Ana ', correo: ' Ana@Correo.COM ' })).toEqual({
      ...VALIDO,
      nombre: 'Ana',
      correo: 'ana@correo.com',
    })
  })
})
