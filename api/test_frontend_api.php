<?php
// test_frontend_api.php - Script para probar la conectividad del frontend con las APIs

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Prueba de Conectividad Frontend-API</h1>";
echo "<style>body { font-family: Arial, sans-serif; margin: 20px; } .success { color: green; } .error { color: red; } .info { color: blue; }</style>";

// Simular la llamada que hace el frontend desde localhost:5173
echo "<h2>Probando desde localhost:5173 (como el frontend)</h2>";

// Probar get_clients.php
echo "<h3>Probando /api/get_clients.php</h3>";
$context = stream_context_create([
    "http" => [
        "method" => "GET",
        "header" => "Origin: http://localhost:5173\r\n" .
                   "Referer: http://localhost:5173/\r\n" .
                   "User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36\r\n"
    ]
]);

try {
    $url = "http://localhost/Web%20Chacabana%202/api/get_clients.php";
    $response = file_get_contents($url, false, $context);

    if ($response !== false) {
        $data = json_decode($response, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            echo "<div class='success'>✓ API responde correctamente</div>";
            echo "<div class='info'>Clientes devueltos: " . count($data) . "</div>";
            if (count($data) > 0) {
                echo "<div class='info'>Primer cliente: " . $data[0]['name'] . "</div>";
            }
        } else {
            echo "<div class='error'>✗ Error decodificando JSON: " . json_last_error_msg() . "</div>";
        }
    } else {
        echo "<div class='error'>✗ Error llamando a la API</div>";
    }
} catch (Exception $e) {
    echo "<div class='error'>✗ Excepción: " . $e->getMessage() . "</div>";
}

// Probar get_inventarios.php
echo "<h3>Probando /api/get_inventarios.php</h3>";
try {
    $url = "http://localhost/Web%20Chacabana%202/api/get_inventarios.php";
    $response = file_get_contents($url, false, $context);

    if ($response !== false) {
        $data = json_decode($response, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            echo "<div class='success'>✓ API responde correctamente</div>";
            echo "<div class='info'>Productos devueltos: " . count($data) . "</div>";
            if (count($data) > 0) {
                echo "<div class='info'>Primer producto: " . $data[0]['name'] . "</div>";
            }
        } else {
            echo "<div class='error'>✗ Error decodificando JSON: " . json_last_error_msg() . "</div>";
        }
    } else {
        echo "<div class='error'>✗ Error llamando a la API</div>";
    }
} catch (Exception $e) {
    echo "<div class='error'>✗ Excepción: " . $e->getMessage() . "</div>";
}

// Verificar configuración de CORS
echo "<h2>Verificando configuración CORS</h2>";
$headers = get_headers("http://localhost/Web%20Chacabana%202/api/get_clients.php", 1);
echo "<div class='info'>Headers de respuesta:</div>";
echo "<pre>";
print_r($headers);
echo "</pre>";

// Probar OPTIONS request (preflight)
echo "<h3>Probando OPTIONS request (CORS preflight)</h3>";
$options_context = stream_context_create([
    "http" => [
        "method" => "OPTIONS",
        "header" => "Origin: http://localhost:5173\r\n" .
                   "Access-Control-Request-Method: GET\r\n" .
                   "Access-Control-Request-Headers: Content-Type\r\n"
    ]
]);

try {
    $url = "http://localhost/Web%20Chacabana%202/api/get_clients.php";
    $response = file_get_contents($url, false, $options_context);
    echo "<div class='success'>✓ OPTIONS request exitoso</div>";
} catch (Exception $e) {
    echo "<div class='error'>✗ Error en OPTIONS request: " . $e->getMessage() . "</div>";
}

echo "<h2>Diagnóstico completado</h2>";
echo "<div class='info'>Si las APIs responden correctamente pero el frontend no las usa, el problema está en el código del frontend.</div>";
?></content>
<parameter name="filePath">c:\xampp\htdocs\Web Chacabana 2\api\test_frontend_api.php
