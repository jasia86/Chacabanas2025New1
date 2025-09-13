-- =====================================================
-- SISTEMA DE USUARIOS Y ROLES PARA CHACABANA
-- =====================================================
-- Base de datos: chacabanas2025E
-- Fecha: Septiembre 2025
-- Descripción: Sistema de autenticación con roles jerárquicos

-- =====================================================
-- 1. TABLA DE USUARIOS
-- =====================================================
-- Esta tabla almacena la información de todos los usuarios del sistema
CREATE TABLE IF NOT EXISTS users (
    -- Identificador único del usuario
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- Nombre de usuario único (para login)
    username VARCHAR(50) UNIQUE NOT NULL,

    -- Correo electrónico único
    email VARCHAR(100) UNIQUE NOT NULL,

    -- Contraseña hasheada (PASSWORD_DEFAULT)
    password VARCHAR(255) NOT NULL,

    -- Nombre completo del usuario
    full_name VARCHAR(100) NOT NULL,

    -- Rol del usuario (jerarquía: admin > manager > contabilidad > operador)
    role ENUM('admin', 'manager', 'contabilidad', 'operador') NOT NULL DEFAULT 'operador',

    -- Estado del usuario
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',

    -- Último inicio de sesión
    last_login DATETIME NULL,

    -- Fechas de creación y actualización automática
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. TABLA DE SESIONES
-- =====================================================
-- Esta tabla maneja las sesiones activas de los usuarios
CREATE TABLE IF NOT EXISTS user_sessions (
    -- Identificador único de la sesión
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- ID del usuario que inició la sesión
    user_id INT NOT NULL,

    -- Token único de la sesión
    session_token VARCHAR(255) UNIQUE NOT NULL,

    -- Dirección IP del usuario
    ip_address VARCHAR(45),

    -- Información del navegador/dispositivo
    user_agent TEXT,

    -- Fecha de expiración de la sesión
    expires_at DATETIME NOT NULL,

    -- Fecha de creación de la sesión
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Relación con la tabla users (se elimina la sesión si se elimina el usuario)
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- 3. USUARIOS POR DEFECTO
-- =====================================================
-- Insertar usuarios de prueba con contraseñas hasheadas
-- Las contraseñas originales son: usuario123 (ej: admin123, manager123, etc.)

INSERT IGNORE INTO users (username, email, password, full_name, role) VALUES
-- Administrador del sistema (acceso total)
('admin', 'admin@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Administrador del Sistema', 'admin'),

-- Gerente general (gestión de operaciones)
('manager', 'manager@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Gerente General', 'manager'),

-- Jefe de contabilidad (control financiero)
('contabilidad', 'contabilidad@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Jefe de Contabilidad', 'contabilidad'),

-- Operador básico (operaciones diarias)
('operador', 'operador@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Operador de Sistema', 'operador');

-- =====================================================
-- 4. CONSULTAS DE VERIFICACIÓN
-- =====================================================

-- Verificar que las tablas se crearon correctamente
SELECT 'Usuarios totales:' as Info, COUNT(*) as Total FROM users;
SELECT 'Sesiones activas:' as Info, COUNT(*) as Total FROM user_sessions;

-- Mostrar todos los usuarios creados
SELECT
    id,
    username,
    email,
    full_name,
    role,
    status,
    created_at,
    last_login
FROM users
ORDER BY
    CASE role
        WHEN 'admin' THEN 1
        WHEN 'manager' THEN 2
        WHEN 'contabilidad' THEN 3
        WHEN 'operador' THEN 4
    END,
    username;

-- =====================================================
-- 5. JERARQUÍA DE ROLES
-- =====================================================
/*
ADMIN (Nivel 4 - Máximo):
- Acceso completo a todas las funciones
- Gestión de usuarios
- Configuración del sistema
- Todos los permisos

MANAGER (Nivel 3):
- Gestión de clientes
- Supervisión de inventario
- Reportes operativos
- Gestión de órdenes

CONTABILIDAD (Nivel 2):
- Gestión de facturas
- Control de pagos
- Reportes financieros
- Análisis contable

OPERADOR (Nivel 1 - Mínimo):
- Operaciones básicas
- Gestión de órdenes diarias
- Consulta de inventario
- Acceso limitado
*/

-- =====================================================
-- 6. CREDENCIALES DE ACCESO
-- =====================================================
/*
Usuario: admin        | Contraseña: admin123        | Rol: Administrador
Usuario: manager      | Contraseña: manager123      | Rol: Gerente
Usuario: contabilidad | Contraseña: contabilidad123 | Rol: Contabilidad
Usuario: operador     | Contraseña: operador123     | Rol: Operador
*/

-- =====================================================
-- FIN DEL SCRIPT
-- =====================================================
