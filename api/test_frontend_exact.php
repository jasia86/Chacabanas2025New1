<?php
// test_frontend_exact.php - Simular exactamente lo que hace el frontend

header('Content-Type: application/json');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Conexión a la base de datos fallida: ' . $conn->connect_error]));
}

echo "=== SIMULACIÓN EXACTA DEL FRONTEND ===\n\n";

// Simular exactamente los datos que envía el frontend cuando el usuario hace clic en "Guardar Factura"
// Estos datos vienen del componente InvoiceCreate.jsx

$frontendData = [
    'fecha_emision' => date('Y-m-d'),
    'fecha_vencimiento' => null,
    'numero_factura' => 'INV-' . time(),
    'ncf' => null,
    'cliente_id' => 1, // Este debe existir en la base de datos
    'orden_id' => null,
    'orden_code' => null,
    'nota' => '',
    'terminos' => '',
    'metodo_pago' => 'Efectivo',
    'registrado_pago' => 0,
    'lineas' => [
        [
            'product' => 'Producto de Prueba',
            'description' => 'Descripción de prueba',
            'qty' => 1,
            'precio_unitario' => 100.00,
            'subtotal' => 100.00
        ]
    ]
];

echo "Datos que debería enviar el frontend:\n";
echo json_encode($frontendData, JSON_PRETTY_PRINT) . "\n\n";

// Simular la validación del frontend
echo "=== VALIDACIÓN DEL FRONTEND ===\n";

$clientName = 'Cliente de Prueba'; // Simular que hay un cliente
$items = $frontendData['lineas'];

echo "Cliente: '$clientName'\n";
echo "Items count: " . count($items) . "\n";

if (!$clientName) {
    echo "❌ ERROR: Cliente requerido\n";
    exit;
}

$hasValidItem = false;
foreach ($items as $item) {
    if (isset($item['precio_unitario']) && $item['precio_unitario'] > 0) {
        $hasValidItem = true;
        break;
    }
}

echo "Tiene item válido: " . ($hasValidItem ? 'SÍ' : 'NO') . "\n\n";

if (!$hasValidItem) {
    echo "❌ ERROR: Agrega al menos un item con precio mayor a 0\n";
    exit;
}

echo "✅ VALIDACIÓN DEL FRONTEND PASADA\n\n";

// Ahora enviar los datos a la API real
echo "=== ENVIANDO A LA API REAL ===\n";

$ch = curl_init('http://localhost/Web%20Chacabana%202/api/create_factura.php');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($frontendData));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Accept: application/json'
]);

$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

echo "HTTP Code: $httpCode\n";
if ($curlError) {
    echo "cURL Error: $curlError\n";
} else {
    echo "Respuesta de la API:\n";
    $responseData = json_decode($response, true);
    if (json_last_error() === JSON_ERROR_NONE) {
        echo json_encode($responseData, JSON_PRETTY_PRINT) . "\n";
    } else {
        echo "Respuesta raw: $response\n";
    }
}

$conn->close();
?>
