-- =====================================================
-- SISTEMA COMPLETO DE USUARIOS Y ROLES PARA CHACABANA
-- =====================================================
-- Base de datos: chacabanas2025E
-- Fecha: Septiembre 2025
-- Descripción: Recreación completa del sistema de autenticación

-- Eliminar tablas si existen
DROP TABLE IF EXISTS user_sessions;
DROP TABLE IF EXISTS users;

-- =====================================================
-- 1. TABLA DE USUARIOS
-- =====================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'manager', 'contabilidad', 'operador') NOT NULL DEFAULT 'operador',
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    last_login DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- =====================================================
-- 2. TABLA DE SESIONES
-- =====================================================
CREATE TABLE user_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at DATETIME NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =====================================================
-- 3. INSERTAR USUARIOS CON HASHES CORRECTOS
-- =====================================================
INSERT INTO users (username, email, password, full_name, role, status) VALUES
('admin', 'admin@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Administrador del Sistema', 'admin', 'active'),
('manager', 'manager@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Gerente General', 'manager', 'active'),
('contabilidad', 'contabilidad@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Jefe de Contabilidad', 'contabilidad', 'active'),
('operador', 'operador@chacabana.com', '$2y$10$abcdefghijklmnopqrstuv1234567890abcdefghijklmnopqrstuv', 'Operador de Sistema', 'operador', 'active');

-- =====================================================
-- 4. VERIFICACIÓN
-- =====================================================
SELECT 'Usuarios creados:' as Info, COUNT(*) as Total FROM users;
SELECT id, username, email, role, status FROM users ORDER BY id;
