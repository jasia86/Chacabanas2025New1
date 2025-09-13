<?php
// remove_auth_system.php
// Script seguro para eliminar el sistema de autenticación:
// - Borra las tablas `user_sessions` y `users` de la base de datos
// - Mueve los archivos de autenticación a api/auth_backup/ (no los elimina definitivamente)

header('Content-Type: text/plain; charset=utf-8');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "*** SCRIPT DE REMOCION DEL SISTEMA DE AUTH ***\n";
echo "Conexión: $servername / $dbname\n\n";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo "Error de conexión a la BD: " . $conn->connect_error . "\n";
    exit(1);
}

// -- 1) Dropear tablas (si existen)
$drops = [
    "DROP TABLE IF EXISTS user_sessions;",
    "DROP TABLE IF EXISTS users;",
];

foreach ($drops as $sql) {
    echo "Ejecutando: $sql\n";
    if ($conn->query($sql) === TRUE) {
        echo "  -> OK\n";
    } else {
        echo "  -> ERROR: " . $conn->error . "\n";
    }
}

// -- 2) Crear carpeta de backup y mover archivos de auth
$folder = __DIR__ . DIRECTORY_SEPARATOR . 'auth_backup';
if (!is_dir($folder)) {
    if (!mkdir($folder, 0755)) {
        echo "No se pudo crear carpeta de backup: $folder\n";
        exit(1);
    }
}

$files_to_backup = [
    'login.php',
    'logout.php',
    'verify_session.php',
    'get_users.php',
    'create_users_table.php',
    'create_users_tables.sql',
    'create_users_table.php',
    'test_login.php',
    'test_auth.php',
    'test_complete_auth.php',
    'setup_complete_auth.php',
    'setup_users_complete.sql',
    'generate_hash.php',
    'update_admin_password.php',
    'generate_all_hashes.php',
    'login_server.php',
    'check_users.php',
    'check_and_create_tables.php'
];

foreach ($files_to_backup as $f) {
    $src = __DIR__ . DIRECTORY_SEPARATOR . $f;
    if (file_exists($src)) {
        $dst = $folder . DIRECTORY_SEPARATOR . $f;
        // si ya existe en backup, renombrar con timestamp
        if (file_exists($dst)) {
            $dst = $folder . DIRECTORY_SEPARATOR . pathinfo($f, PATHINFO_FILENAME) . '_' . time() . '.' . pathinfo($f, PATHINFO_EXTENSION);
        }
        if (@rename($src, $dst)) {
            echo "Movido: $f -> auth_backup/" . basename($dst) . "\n";
        } else {
            echo "Fallo al mover: $f (permisos?)\n";
        }
    } else {
        echo "No existe: $f\n";
    }
}

// -- 3) Opcional: eliminar referencias en src que importen useAuth (no borramos automaticamente)
echo "\nNota: Los archivos frontend que importen auth no se modifican automáticamente. Revisa imports en src/ y reconstruye el frontend si es necesario.\n";

echo "\n*** PROCESO COMPLETADO. Revisa api/auth_backup/ para los archivos movidos. ***\n";

$conn->close();

?>
