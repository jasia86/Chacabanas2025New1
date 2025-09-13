-- Script SQL para crear la tabla factura_pagos
-- Ejecutar en phpMyAdmin o en la consola de MySQL

USE chacabanas2025E;

-- Crear tabla factura_pagos si no existe
CREATE TABLE IF NOT EXISTS factura_pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    factura_id INT NOT NULL,
    orden_pago_id INT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method VARCHAR(50),
    paymentDate DATETIME,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE,
    FOREIGN KEY (orden_pago_id) REFERENCES orden_pagos(id) ON DELETE SET NULL
);

-- Verificar que la tabla se creó correctamente
SHOW TABLES LIKE 'factura_pagos';

-- Mostrar estructura de la tabla
DESCRIBE factura_pagos;
