<?php
// test_inventory_system.php - Script para probar el sistema de inventario completo

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Prueba del Sistema de Inventario</h1>";
echo "<style>body { font-family: Arial, sans-serif; margin: 20px; } .success { color: green; } .error { color: red; } .info { color: blue; }</style>";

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

// Verificar estructura de la tabla inventario
echo "<h2>1. Verificando estructura de tabla inventario</h2>";
$result = $conn->query("DESCRIBE inventario");
if ($result) {
    echo "<div class='success'>✓ Tabla inventario existe</div>";
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Key</th><th>Default</th><th>Extra</th></tr>";
    while ($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $row['Field'] . "</td>";
        echo "<td>" . $row['Type'] . "</td>";
        echo "<td>" . $row['Null'] . "</td>";
        echo "<td>" . $row['Key'] . "</td>";
        echo "<td>" . $row['Default'] . "</td>";
        echo "<td>" . $row['Extra'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div class='error'>✗ Error obteniendo estructura de tabla: " . $conn->error . "</div>";
}

// Contar productos existentes
echo "<h2>2. Contando productos existentes</h2>";
$count_result = $conn->query("SELECT COUNT(*) as total FROM inventario");
if ($count_result) {
    $count = $count_result->fetch_assoc()['total'];
    echo "<div class='info'>Total de productos en inventario: $count</div>";
} else {
    echo "<div class='error'>✗ Error contando productos: " . $conn->error . "</div>";
}

// Mostrar primeros 5 productos
echo "<h2>3. Primeros 5 productos</h2>";
$products_result = $conn->query("SELECT id, name, sku, stock, price, created_at FROM inventario LIMIT 5");
if ($products_result && $products_result->num_rows > 0) {
    echo "<table border='1' style='border-collapse: collapse; margin: 10px 0;'>";
    echo "<tr><th>ID</th><th>Nombre</th><th>SKU</th><th>Stock</th><th>Precio</th><th>Fecha Creación</th></tr>";
    while ($product = $products_result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>" . $product['id'] . "</td>";
        echo "<td>" . $product['name'] . "</td>";
        echo "<td>" . ($product['sku'] ?: '-') . "</td>";
        echo "<td>" . $product['stock'] . "</td>";
        echo "<td>" . ($product['price'] ? '$' . number_format($product['price'], 2) : '-') . "</td>";
        echo "<td>" . $product['created_at'] . "</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<div class='info'>No hay productos en el inventario</div>";
}

// Probar APIs
echo "<h2>4. Probando APIs</h2>";

// Probar get_inventarios.php
echo "<h3>Probando get_inventarios.php</h3>";
$api_url = "http://localhost/Web%20Chacabana%202/api/get_inventarios.php";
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
        if (json_last_error() === JSON_ERROR_NONE) {
            echo "<div class='success'>✓ API get_inventarios.php responde correctamente</div>";
            echo "<div class='info'>Productos devueltos: " . count($data) . "</div>";
            if (count($data) > 0) {
                echo "<div class='info'>Primer producto: " . $data[0]['name'] . "</div>";
            }
        } else {
            echo "<div class='error'>✗ Error decodificando respuesta JSON: " . json_last_error_msg() . "</div>";
        }
    } else {
        echo "<div class='error'>✗ Error llamando a get_inventarios.php</div>";
    }
} catch (Exception $e) {
    echo "<div class='error'>✗ Excepción en get_inventarios.php: " . $e->getMessage() . "</div>";
}

// Probar create_inventario.php con datos de prueba
echo "<h3>Probando create_inventario.php</h3>";
$test_product = [
    'name' => 'Producto de Prueba ' . time(),
    'sku' => 'TEST-' . rand(1000, 9999),
    'stock' => 10,
    'price' => 25.50
];

$create_url = "http://localhost/Web%20Chacabana%202/api/create_inventario.php";
$create_context = stream_context_create([
    "http" => [
        "method" => "POST",
        "header" => "Content-Type: application/json\r\n",
        "content" => json_encode($test_product)
    ]
]);

try {
    $create_response = file_get_contents($create_url, false, $create_context);
    if ($create_response !== false) {
        $create_data = json_decode($create_response, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            if (isset($create_data['success']) && $create_data['success']) {
                echo "<div class='success'>✓ API create_inventario.php funciona correctamente</div>";
                echo "<div class='info'>Producto creado: " . $create_data['product']['name'] . "</div>";
                $created_id = $create_data['product']['id'];

                // Probar delete_inventario.php con el producto creado
                echo "<h3>Probando delete_inventario.php</h3>";
                $delete_url = "http://localhost/Web%20Chacabana%202/api/delete_inventario.php?id=" . $created_id;
                $delete_context = stream_context_create([
                    "http" => [
                        "method" => "DELETE",
                        "header" => "Content-Type: application/json\r\n"
                    ]
                ]);

                $delete_response = file_get_contents($delete_url, false, $delete_context);
                if ($delete_response !== false) {
                    $delete_data = json_decode($delete_response, true);
                    if (json_last_error() === JSON_ERROR_NONE && isset($delete_data['success']) && $delete_data['success']) {
                        echo "<div class='success'>✓ API delete_inventario.php funciona correctamente</div>";
                    } else {
                        echo "<div class='error'>✗ Error en delete_inventario.php: " . ($delete_data['error'] ?? 'Respuesta inválida') . "</div>";
                    }
                } else {
                    echo "<div class='error'>✗ Error llamando a delete_inventario.php</div>";
                }
            } else {
                echo "<div class='error'>✗ Error en create_inventario.php: " . ($create_data['error'] ?? 'Respuesta inválida') . "</div>";
            }
        } else {
            echo "<div class='error'>✗ Error decodificando respuesta JSON de create: " . json_last_error_msg() . "</div>";
        }
    } else {
        echo "<div class='error'>✗ Error llamando a create_inventario.php</div>";
    }
} catch (Exception $e) {
    echo "<div class='error'>✗ Excepción en create_inventario.php: " . $e->getMessage() . "</div>";
}

$conn->close();

echo "<h2>5. Resumen</h2>";
echo "<div class='info'>Prueba completada. Revisa los resultados arriba para verificar el estado del sistema de inventario.</div>";
?></content>
<parameter name="filePath">c:\xampp\htdocs\Web Chacabana 2\api\test_inventory_system.php
