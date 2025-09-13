<?php
// test_create_client.php - Script para probar la creación de clientes

$testData = [
    'name' => 'Cliente de Prueba',
    'email' => 'cliente.prueba' . time() . '@example.com',
    'phone' => '+1-809-123-4567',
    'company' => 'Empresa de Prueba',
    'rnc' => '123456789',
    'address' => 'Calle Principal #123, Santo Domingo',
    'description' => 'Cliente creado para pruebas'
];

$ch = curl_init('http://localhost/Web%20Chacabana%202/api/create_client.php');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($testData));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Accept: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

echo "Código HTTP: $httpCode\n";
echo "Respuesta:\n";
echo $response . "\n";

// Verificar si se guardó en la base de datos
if ($httpCode === 200) {
    $result = json_decode($response, true);
    if (isset($result['success']) && $result['success']) {
        echo "\n✅ Cliente creado exitosamente con ID: " . $result['id'] . "\n";

        // Verificar en la base de datos
        $servername = "localhost";
        $username = "root";
        $password = "";
        $dbname = "chacabanas2025E";

        $conn = new mysqli($servername, $username, $password, $dbname);
        if ($conn->connect_error) {
            die("❌ Error de conexión: " . $conn->connect_error);
        }

        $id = $result['id'];
        $stmt = $conn->prepare("SELECT * FROM clientes WHERE id = ?");
        $stmt->bind_param('i', $id);
        $stmt->execute();
        $dbResult = $stmt->get_result();

        if ($dbResult->num_rows > 0) {
            $cliente = $dbResult->fetch_assoc();
            echo "\n✅ Verificación en BD exitosa:\n";
            echo "ID: " . $cliente['id'] . "\n";
            echo "Nombre: " . $cliente['name'] . "\n";
            echo "Email: " . $cliente['email'] . "\n";
            echo "Teléfono: " . $cliente['phone'] . "\n";
            echo "Empresa: " . $cliente['company'] . "\n";
            echo "RNC: " . $cliente['rnc'] . "\n";
            echo "Dirección: " . $cliente['address'] . "\n";
            echo "Descripción: " . $cliente['description'] . "\n";
            echo "Creado: " . $cliente['created_at'] . "\n";
        } else {
            echo "\n❌ Error: Cliente no encontrado en la base de datos\n";
        }

        $stmt->close();
        $conn->close();
    } else {
        echo "\n❌ Error en la respuesta de la API: " . ($result['error'] ?? 'Error desconocido') . "\n";
    }
} else {
    echo "\n❌ Error HTTP en la API\n";
}
?>
