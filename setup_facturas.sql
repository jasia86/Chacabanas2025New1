-- Crear tablas de facturas para Chacabana
USE chacabanas2025E;

-- Crear tabla de facturas
CREATE TABLE IF NOT EXISTS facturas (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    fecha_emision DATE NOT NULL,
    fecha_vencimiento DATE,
    numero_factura VARCHAR(50) NOT NULL UNIQUE,
    ncf VARCHAR(50),
    cliente_id INT(11),
    nota TEXT,
    terminos VARCHAR(255),
    total DECIMAL(10,2) DEFAULT 0,
    metodo_pago ENUM('Efectivo', 'Transferencia', 'Tarjeta'),
    registrado_pago TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id) ON DELETE SET NULL
);

-- Crear tabla de líneas de factura
CREATE TABLE IF NOT EXISTS factura_lineas (
    id INT(11) AUTO_INCREMENT PRIMARY KEY,
    factura_id INT(11) NOT NULL,
    product VARCHAR(255) NOT NULL,
    description TEXT,
    qty INT(11) NOT NULL DEFAULT 1,
    precio_unitario DECIMAL(10,2) DEFAULT 0,
    subtotal DECIMAL(10,2) DEFAULT 0,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE
);

-- Verificar que las tablas se crearon
SHOW TABLES LIKE 'facturas';
SHOW TABLES LIKE 'factura_lineas';
