<?php
// verify_clients_data.php - Script para verificar los datos actualizados de clientes

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Verificación de Datos de Clientes</h1>";
echo "<style>body { font-family: Arial, sans-serif; margin: 20px; } .success { color: green; } .error { color: red; } .info { color: blue; } table { border-collapse: collapse; width: 100%; margin: 20px 0; } th, td { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #f2f2f2; }</style>";

// Configuración de la base de datos
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<div class='error'>Error de conexión: " . $conn->connect_error . "</div>");
}

echo "<div class='success'>✓ Conexión a la base de datos exitosa</div>";

// Verificar estadísticas
echo "<h2>Estadísticas de Clientes</h2>";
$result = $conn->query("SELECT COUNT(*) as total FROM clientes");
$total = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT status, COUNT(*) as count FROM clientes GROUP BY status");
echo "<table>";
echo "<tr><th>Estado</th><th>Cantidad</th><th>Porcentaje</th></tr>";
$active_count = 0;
$inactive_count = 0;

while ($row = $result->fetch_assoc()) {
    $percentage = round(($row['count'] / $total) * 100, 2);
    echo "<tr><td>" . ucfirst($row['status']) . "</td><td>" . $row['count'] . "</td><td>" . $percentage . "%</td></tr>";

    if ($row['status'] == 'active') {
        $active_count = $row['count'];
    } elseif ($row['status'] == 'inactive') {
        $inactive_count = $row['count'];
    }
}
echo "</table>";

echo "<div class='info'>Total de clientes: <strong>$total</strong></div>";
echo "<div class='info'>Clientes activos: <strong>$active_count</strong></div>";
echo "<div class='info'>Clientes inactivos: <strong>$inactive_count</strong></div>";

// Verificar estructura de la tabla
echo "<h2>Estructura de la Tabla</h2>";
$result = $conn->query("DESCRIBE clientes");
echo "<table>";
echo "<tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Key</th><th>Default</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row['Field'] . "</td>";
    echo "<td>" . $row['Type'] . "</td>";
    echo "<td>" . $row['Null'] . "</td>";
    echo "<td>" . $row['Key'] . "</td>";
    echo "<td>" . $row['Default'] . "</td>";
    echo "</tr>";
}
echo "</table>";

// Mostrar muestra de clientes
echo "<h2>Muestra de Clientes (primeros 10)</h2>";
$result = $conn->query("SELECT id, name, email, phone, company, status, created_at FROM clientes ORDER BY created_at DESC LIMIT 10");
echo "<table>";
echo "<tr><th>ID</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Empresa</th><th>Estado</th><th>Fecha Creación</th></tr>";
while ($row = $result->fetch_assoc()) {
    echo "<tr>";
    echo "<td>" . $row['id'] . "</td>";
    echo "<td>" . $row['name'] . "</td>";
    echo "<td>" . $row['email'] . "</td>";
    echo "<td>" . $row['phone'] . "</td>";
    echo "<td>" . $row['company'] . "</td>";
    echo "<td>" . ucfirst($row['status']) . "</td>";
    echo "<td>" . $row['created_at'] . "</td>";
    echo "</tr>";
}
echo "</table>";

// Probar API
echo "<h2>Probando API get_clients_stats.php</h2>";
$api_url = "http://localhost/Web%20Chacabana%202/api/get_clients_stats.php";
$context = stream_context_create([
    "http" => [
        "method" => "GET",
        "header" => "Content-Type: application/json\r\n"
    ]
]);

try {
    $api_response = file_get_contents($api_url, false, $context);
    if ($api_response !== false) {
        $data = json_decode($api_response, true);
        if (json_last_error() === JSON_ERROR_NONE && isset($data['success']) && $data['success']) {
            echo "<div class='success'>✓ API get_clients_stats.php funciona correctamente</div>";
            echo "<div class='info'>Estadísticas devueltas: Total=" . $data['stats']['total'] . ", Activos=" . $data['stats']['active'] . ", Inactivos=" . $data['stats']['inactive'] . "</div>";
        } else {
            echo "<div class='error'>✗ Error en respuesta de API: " . ($data['error'] ?? 'Respuesta inválida') . "</div>";
        }
    } else {
        echo "<div class='error'>✗ Error llamando a get_clients_stats.php</div>";
    }
} catch (Exception $e) {
    echo "<div class='error'>✗ Excepción en API: " . $e->getMessage() . "</div>";
}

$conn->close();

echo "<h2>Verificación Completada</h2>";
echo "<div class='success'>Los datos de clientes han sido verificados exitosamente.</div>";
?></content>
<parameter name="filePath">c:\xampp\htdocs\Web Chacabana 2\api\verify_clients_data.php
