<?php
// Script para crear múltiples órdenes con pagos
// Acceder desde el navegador: http://localhost/Web%20Chacabana%202/api/create_multiple_test_orders.php

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

echo "<h1>Crear Múltiples Órdenes de Prueba con Pagos</h1>";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die("<p style='color: red;'>Connection failed: " . $conn->connect_error . "</p>");
}

echo "<p style='color: green;'>✅ Conectado a la base de datos</p>";

// Verificar si ya existe un cliente de prueba
$result = $conn->query("SELECT id FROM clientes WHERE name = 'Cliente de Prueba'");
if ($result->num_rows > 0) {
    $cliente_id = $result->fetch_assoc()['id'];
    echo "<p style='color: blue;'>ℹ️ Usando cliente existente ID: $cliente_id</p>";
} else {
    // Crear cliente si no existe
    $sql = "INSERT INTO clientes (name, email, phone, address) VALUES ('Cliente de Prueba', 'cliente@test.com', '809-123-4567', 'Dirección de prueba')";
    $conn->query($sql);
    $cliente_id = $conn->insert_id;
    echo "<p style='color: green;'>✅ Cliente creado ID: $cliente_id</p>";
}

// Datos de prueba para múltiples órdenes
$ordenes_data = [
    [
        'productos' => [
            ['productType' => 'Camisa Blanca', 'description' => 'Camisa de algodón', 'qty' => 3, 'unitPrice' => 45.00],
            ['productType' => 'Pantalón Negro', 'description' => 'Pantalón de tela', 'qty' => 2, 'unitPrice' => 75.00]
        ],
        'pagos' => [
            ['amount' => 135.00, 'paymentMethod' => 'efectivo', 'notes' => 'Pago inicial'],
            ['amount' => 90.00, 'paymentMethod' => 'transferencia', 'notes' => 'Segundo pago']
        ],
        'total' => 255.00
    ],
    [
        'productos' => [
            ['productType' => 'Chaqueta Azul', 'description' => 'Chaqueta de mezclilla', 'qty' => 1, 'unitPrice' => 120.00],
            ['productType' => 'Camisa Celeste', 'description' => 'Camisa formal', 'qty' => 2, 'unitPrice' => 55.00]
        ],
        'pagos' => [
            ['amount' => 120.00, 'paymentMethod' => 'tarjeta', 'notes' => 'Pago único']
        ],
        'total' => 230.00
    ],
    [
        'productos' => [
            ['productType' => 'Uniforme Completo', 'description' => 'Uniforme de trabajo', 'qty' => 5, 'unitPrice' => 80.00],
            ['productType' => 'Gorra', 'description' => 'Gorra con logo', 'qty' => 5, 'unitPrice' => 15.00]
        ],
        'pagos' => [
            ['amount' => 200.00, 'paymentMethod' => 'efectivo', 'notes' => 'Pago parcial'],
            ['amount' => 175.00, 'paymentMethod' => 'transferencia', 'notes' => 'Pago restante']
        ],
        'total' => 475.00
    ]
];

$ordenes_creadas = [];

foreach ($ordenes_data as $index => $orden_data) {
    echo "<h2>Creando Orden " . ($index + 1) . "...</h2>";

    // Crear orden
    $order_code = 'ORD-' . date('Ymd-His') . '-' . ($index + 1);
    $sql = "INSERT INTO ordenes (orderNumber, orderCode, clientId, clientName, total, status)
            VALUES ('$order_code', '$order_code', $cliente_id, 'Cliente de Prueba', {$orden_data['total']}, 'Pendiente')";

    if ($conn->query($sql)) {
        $orden_id = $conn->insert_id;
        echo "<p style='color: green;'>✅ Orden creada ID: $orden_id, Código: $order_code</p>";

        // Crear productos
        foreach ($orden_data['productos'] as $producto) {
            $sql = "INSERT INTO orden_productos (orden_id, productType, description, qty, unitPrice)
                   VALUES ($orden_id, '{$producto['productType']}', '{$producto['description']}', {$producto['qty']}, {$producto['unitPrice']})";
            $conn->query($sql);
        }
        echo "<p style='color: green;'>✅ Productos creados: " . count($orden_data['productos']) . "</p>";

        // Crear pagos
        foreach ($orden_data['pagos'] as $pago) {
            $sql = "INSERT INTO orden_pagos (orden_id, amount, paymentMethod, paymentDate, notes)
                   VALUES ($orden_id, {$pago['amount']}, '{$pago['paymentMethod']}', '" . date('Y-m-d H:i:s') . "', '{$pago['notes']}')";
            $conn->query($sql);
        }
        echo "<p style='color: green;'>✅ Pagos creados: " . count($orden_data['pagos']) . "</p>";

        $ordenes_creadas[] = [
            'id' => $orden_id,
            'code' => $order_code,
            'total' => $orden_data['total'],
            'pagos_count' => count($orden_data['pagos'])
        ];

    } else {
        echo "<p style='color: red;'>❌ Error creando orden: " . $conn->error . "</p>";
    }
}

echo "<h2>✅ Órdenes creadas exitosamente:</h2>";
echo "<table border='1'>";
echo "<tr><th>ID</th><th>Código</th><th>Total</th><th>Pagos</th><th>Acción</th></tr>";

foreach ($ordenes_creadas as $orden) {
    echo "<tr>";
    echo "<td>{$orden['id']}</td>";
    echo "<td>{$orden['code']}</td>";
    echo "<td>\${$orden['total']}</td>";
    echo "<td>{$orden['pagos_count']}</td>";
    echo "<td><a href='create_test_invoice.php?order_id={$orden['id']}' target='_blank'>Crear Factura</a></td>";
    echo "</tr>";
}
echo "</table>";

echo "<p><strong>Total órdenes creadas: " . count($ordenes_creadas) . "</strong></p>";

// Enlaces útiles
echo "<h3>Enlaces útiles:</h3>";
echo "<p><a href='test_payment_copy.php'>💰 Ver todas las órdenes con pagos</a></p>";
echo "<p><a href='check_invoices.php'>📊 Ver facturas existentes</a></p>";
echo "<p><a href='create_manual_invoice.php'>➕ Crear factura manual</a></p>";

$conn->close();

echo "<hr>";
echo "<p><a href='http://localhost/Web%20Chacabana%202/'>← Volver al inicio</a></p>";
?>
