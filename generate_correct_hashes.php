<?php
// Script para generar hashes correctos para las contraseñas
echo "-- =====================================================\n";
echo "-- USUARIOS CON HASHES CORRECTOS\n";
echo "-- =====================================================\n";

$users = [
    ['username' => 'admin', 'password' => 'admin123', 'email' => 'admin@chacabana.com', 'full_name' => 'Administrador del Sistema', 'role' => 'admin'],
    ['username' => 'manager', 'password' => 'manager123', 'email' => 'manager@chacabana.com', 'full_name' => 'Gerente General', 'role' => 'manager'],
    ['username' => 'contabilidad', 'password' => 'contabilidad123', 'email' => 'contabilidad@chacabana.com', 'full_name' => 'Jefe de Contabilidad', 'role' => 'contabilidad'],
    ['username' => 'operador', 'password' => 'operador123', 'email' => 'operador@chacabana.com', 'full_name' => 'Operador de Sistema', 'role' => 'operador']
];

echo "INSERT INTO users (username, email, password, full_name, role, status) VALUES\n";

$values = [];
foreach ($users as $user) {
    $hash = password_hash($user['password'], PASSWORD_DEFAULT);
    $values[] = "('" . $user['username'] . "', '" . $user['email'] . "', '" . $hash . "', '" . $user['full_name'] . "', '" . $user['role'] . "', 'active')";
}

echo implode(",\n", $values) . ";\n\n";

// Verificar que los hashes funcionen
echo "-- =====================================================\n";
echo "-- VERIFICACIÓN DE HASHES\n";
echo "-- =====================================================\n";

foreach ($users as $user) {
    $hash = password_hash($user['password'], PASSWORD_DEFAULT);
    $verify = password_verify($user['password'], $hash);
    echo "-- " . $user['username'] . ": " . ($verify ? "OK" : "ERROR") . "\n";
}
?>
