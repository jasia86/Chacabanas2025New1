<?php
// run_sql_file.php - Ejecuta un archivo SQL en la base de datos

header('Content-Type: text/plain');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";
$sql_file_path = 'create_auth_tables.sql';

// 1. Conectar a la base de datos
$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    die("❌ Error de conexión a la base de datos: " . $conn->connect_error);
}
echo "✅ Conexión a la base de datos exitosa.\n";

// 2. Leer el archivo SQL
if (!file_exists($sql_file_path)) {
    http_response_code(404);
    die("❌ Error: No se encontró el archivo SQL en la ruta: $sql_file_path\n");
}
$sql_content = file_get_contents($sql_file_path);
if ($sql_content === false) {
    http_response_code(500);
    die("❌ Error: No se pudo leer el contenido del archivo SQL.\n");
}
echo "✅ Archivo SQL '$sql_file_path' leído correctamente.\n";

// 3. Ejecutar el script SQL
if ($conn->multi_query($sql_content)) {
    // Es necesario limpiar los resultados de cada query en un multi_query
    do {
        if ($result = $conn->store_result()) {
            $result->free();
        }
    } while ($conn->more_results() && $conn->next_result());
    
    echo "✅ Script SQL ejecutado exitosamente. Las tablas de autenticación deberían estar creadas.\n";
} else {
    http_response_code(500);
    die("❌ Error al ejecutar el script SQL: " . $conn->error . "\n");
}

// 4. Cerrar la conexión
$conn->close();
echo "✅ Conexión cerrada.\n";
?>
