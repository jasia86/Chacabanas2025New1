// Script para probar la conexión a la base de datos
console.log('=== PRUEBA DE CONEXIÓN A BASE DE DATOS ===');

// Probar una consulta simple
fetch('http://localhost/Web%20Chacabana%202/api/test_db.php', {
    method: 'GET',
})
.then(response => {
    console.log('Respuesta de test_db.php:', response.status);
    return response.text();
})
.then(text => {
    console.log('Contenido de la respuesta:', text);
})
.catch(error => {
    console.error('Error:', error);
});

// Si no existe test_db.php, vamos a crear uno simple
console.log('Creando archivo de prueba de BD...');

// Este código debería ejecutarse en Node.js para crear el archivo
const fs = require('fs');
const testDbContent = `<?php
// test_db.php - Prueba simple de conexión a BD
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Conexión fallida: ' . $conn->connect_error]);
    exit;
}

// Verificar si las tablas existen
$tables = ['facturas', 'factura_lineas', 'clientes'];
$missing_tables = [];

foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result->num_rows == 0) {
        $missing_tables[] = $table;
    }
}

if (!empty($missing_tables)) {
    echo json_encode([
        'status' => 'error',
        'message' => 'Tablas faltantes: ' . implode(', ', $missing_tables),
        'missing_tables' => $missing_tables
    ]);
} else {
    echo json_encode([
        'status' => 'success',
        'message' => 'Conexión exitosa y todas las tablas existen'
    ]);
}

$conn->close();
?>`;

try {
    fs.writeFileSync('c:\\xampp\\htdocs\\Web Chacabana 2\\api\\test_db.php', testDbContent);
    console.log('Archivo test_db.php creado exitosamente');
} catch (e) {
    console.error('Error creando archivo:', e);
}

console.log('=== FIN DE LA PRUEBA ===');
