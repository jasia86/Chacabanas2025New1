<?php
// diagnose_database.php - Diagnosticar problemas con la base de datos

echo "<h1>Diagnóstico de Base de Datos</h1>";
echo "<p><a href='test_invoice_form.html'>← Volver al formulario de prueba</a></p>";

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h2>1. Conexión a la base de datos</h2>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo "<p style='color: red;'>❌ Error de conexión: " . $conn->connect_error . "</p>";
    exit;
} else {
    echo "<p style='color: green;'>✅ Conexión exitosa</p>";
}

echo "<h2>2. Verificación de tablas</h2>";

$tables = ['facturas', 'factura_lineas', 'factura_pagos', 'clientes'];
foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result->num_rows > 0) {
        echo "<p style='color: green;'>✅ Tabla '$table' existe</p>";
    } else {
        echo "<p style='color: red;'>❌ Tabla '$table' no existe</p>";
    }
}

echo "<h2>3. Estructura de tabla 'facturas'</h2>";
$result = $conn->query("DESCRIBE facturas");
if ($result) {
    echo "<table border='1' style='border-collapse: collapse;'>";
    echo "<tr><th>Campo</th><th>Tipo</th><th>Null</th><th>Default</th><th>Extra</th></tr>";
    while($row = $result->fetch_assoc()) {
        echo "<tr>";
        echo "<td>{$row['Field']}</td>";
        echo "<td>{$row['Type']}</td>";
        echo "<td>{$row['Null']}</td>";
        echo "<td>{$row['Default']}</td>";
        echo "<td>{$row['Extra']}</td>";
        echo "</tr>";
    }
    echo "</table>";
} else {
    echo "<p style='color: red;'>❌ Error obteniendo estructura: " . $conn->error . "</p>";
}

echo "<h2>4. Verificación de cliente de prueba</h2>";
$result = $conn->query("SELECT id, name FROM clientes WHERE id = 1");
if ($result && $result->num_rows > 0) {
    $cliente = $result->fetch_assoc();
    echo "<p style='color: green;'>✅ Cliente ID 1 encontrado: {$cliente['name']}</p>";
} else {
    echo "<p style='color: orange;'>⚠️ Cliente ID 1 no encontrado</p>";
    echo "<p>Clientes disponibles:</p>";
    $result = $conn->query("SELECT id, name FROM clientes LIMIT 5");
    if ($result && $result->num_rows > 0) {
        echo "<ul>";
        while($row = $result->fetch_assoc()) {
            echo "<li>ID: {$row['id']} - Nombre: {$row['name']}</li>";
        }
        echo "</ul>";
    }
}

echo "<h2>5. Permisos de escritura</h2>";
$testFile = __DIR__ . '/test_write.txt';
if (file_put_contents($testFile, 'test')) {
    echo "<p style='color: green;'>✅ Permisos de escritura OK</p>";
    unlink($testFile);
} else {
    echo "<p style='color: red;'>❌ No hay permisos de escritura</p>";
}

$conn->close();

echo "<h2>6. Próximos pasos</h2>";
echo "<p>Si todo está OK arriba, intenta crear una factura usando el <a href='test_invoice_form.html'>formulario de prueba</a></p>";
echo "<p>Si hay errores, revisa los <a href='view_error_log.php'>logs de error</a></p>";
?>
