-- ============================================================
-- FarmaControl · Etapa 10: inventario y recepción técnica en MySQL
-- Ejecutar DESPUÉS de drogueria_db.sql.
-- Se puede ejecutar varias veces: no duplica columnas ni tablas.
-- ============================================================

USE drogueria_db;

-- MySQL Workbench trae activado el "modo seguro", que bloquea UPDATE
-- sin clave primaria en el WHERE. Lo desactivamos solo durante este script.
SET @modo_seguro_anterior := @@SQL_SAFE_UPDATES;
SET SQL_SAFE_UPDATES = 0;

-- ------------------------------------------------------------
-- 1. productos: agregar unidades por caja (si no existe)
--    En FarmaControl: stock = cajas · precio = precio por caja
-- ------------------------------------------------------------
SET @existe_columna := (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'productos'
    AND COLUMN_NAME = 'unidades_por_caja'
);

SET @sentencia := IF(
  @existe_columna = 0,
  'ALTER TABLE productos ADD COLUMN unidades_por_caja INT NOT NULL DEFAULT 1 AFTER stock',
  'SELECT ''La columna unidades_por_caja ya existe'' AS aviso'
);

PREPARE paso FROM @sentencia;
EXECUTE paso;
DEALLOCATE PREPARE paso;

-- ------------------------------------------------------------
-- 2. productos: llevar las categorías a la lista de FarmaControl
-- ------------------------------------------------------------
UPDATE productos SET categoria = 'Analgésico' WHERE categoria = 'Dolor';
UPDATE productos SET categoria = 'Antihistamínico' WHERE categoria = 'Alergias';
UPDATE productos SET categoria = 'Antiinflamatorio' WHERE categoria = 'Inflamación';

UPDATE productos
SET categoria = 'Otro'
WHERE categoria NOT IN (
  'Analgésico', 'Antibiótico', 'Antiinflamatorio', 'Antihistamínico',
  'Antihipertensivo', 'Antidiabético', 'Gastrointestinal', 'Respiratorio',
  'Vitaminas y suplementos', 'Otro'
);

-- ------------------------------------------------------------
-- 3. Actas de recepción técnica (encabezado)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS actas_recepcion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  fecha_recepcion DATETIME NOT NULL,
  proveedor VARCHAR(120) NOT NULL DEFAULT '',
  nit VARCHAR(20) NOT NULL DEFAULT '',
  orden_compra VARCHAR(40) NOT NULL DEFAULT '',
  factura VARCHAR(40) NOT NULL DEFAULT '',
  remision VARCHAR(40) NOT NULL DEFAULT '',
  transportador VARCHAR(80) NOT NULL DEFAULT '',
  responsable_recepcion VARCHAR(80) NOT NULL DEFAULT '',
  director_tecnico VARCHAR(80) NOT NULL DEFAULT '',
  estado ENUM('borrador', 'cerrada') NOT NULL DEFAULT 'borrador',
  fecha_cierre DATETIME NULL,
  resumen JSON NULL,
  creado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- ------------------------------------------------------------
-- 4. Ítems de cada acta (un ítem = un lote recibido)
--    "datos" guarda el ítem completo; las columnas sueltas permiten buscar.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS items_recepcion (
  id INT AUTO_INCREMENT PRIMARY KEY,
  acta_id INT NOT NULL,
  numero INT NOT NULL,
  producto_id INT NULL,
  lote VARCHAR(40) NOT NULL,
  registro_sanitario VARCHAR(60) NOT NULL,
  cantidad_recibida INT NOT NULL,
  datos JSON NOT NULL,
  evaluacion JSON NULL,
  UNIQUE KEY uq_item_acta_numero (acta_id, numero),
  CONSTRAINT fk_item_acta FOREIGN KEY (acta_id)
    REFERENCES actas_recepcion (id) ON DELETE CASCADE,
  CONSTRAINT fk_item_producto FOREIGN KEY (producto_id)
    REFERENCES productos (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- ------------------------------------------------------------
-- 5. Lotes ingresados (disponibles, en cuarentena o rechazados)
--    Sin ON DELETE en el acta: un acta cerrada es un registro que no se borra.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS lotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  acta_id INT NOT NULL,
  item_id INT NOT NULL,
  producto_id INT NULL,
  nuevo_producto JSON NULL,
  nombre_producto VARCHAR(120) NOT NULL,
  presentacion VARCHAR(80) NOT NULL DEFAULT '',
  tipo_producto VARCHAR(30) NOT NULL,
  requiere_cadena_frio BOOLEAN NOT NULL DEFAULT FALSE,
  registro_sanitario VARCHAR(60) NOT NULL,
  lote VARCHAR(40) NOT NULL,
  vencimiento CHAR(7) NULL,
  sin_vencimiento BOOLEAN NOT NULL DEFAULT FALSE,
  cajas INT NOT NULL,
  estado ENUM('disponible', 'cuarentena', 'rechazado', 'cerrado') NOT NULL,
  dictamen_inicial ENUM('aprobado', 'cuarentena', 'rechazado') NOT NULL,
  causales JSON NOT NULL,
  reporte_sanitario BOOLEAN NOT NULL DEFAULT FALSE,
  disposicion JSON NULL,
  fecha_ingreso DATETIME NOT NULL,
  INDEX idx_lotes_estado (estado),
  INDEX idx_lotes_lote (lote),
  CONSTRAINT fk_lote_acta FOREIGN KEY (acta_id) REFERENCES actas_recepcion (id),
  CONSTRAINT fk_lote_item FOREIGN KEY (item_id) REFERENCES items_recepcion (id),
  CONSTRAINT fk_lote_producto FOREIGN KEY (producto_id)
    REFERENCES productos (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- ------------------------------------------------------------
-- 6. Trazabilidad: cada decisión sobre un lote
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS historial_lotes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lote_id INT NOT NULL,
  fecha DATETIME NOT NULL,
  accion VARCHAR(120) NOT NULL,
  detalle TEXT NOT NULL,
  responsable VARCHAR(80) NOT NULL DEFAULT '',
  CONSTRAINT fk_historial_lote FOREIGN KEY (lote_id)
    REFERENCES lotes (id) ON DELETE CASCADE
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

SET SQL_SAFE_UPDATES = @modo_seguro_anterior;

-- Verificación rápida
SELECT id, nombre, categoria, stock AS cajas, unidades_por_caja, precio AS precio_caja
FROM productos;
