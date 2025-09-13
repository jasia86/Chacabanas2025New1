<?php
// Script para verificar qué órdenes existen en la base de datos
try {
    $pdo = new PDO('mysql:host=localhost;dbname=chacabanas2025E', 'root', '');

    // Obtener todas las órdenes
    $stmt = $pdo->query("SELECT id, orderCode, clientName, status, created_at FROM ordenes ORDER BY created_at DESC");
    $ordenes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo "<h1>Órdenes existentes en la base de datos</h1>";
    echo "<p><strong>Total de órdenes:</strong> " . count($ordenes) . "</p>";

    if (count($ordenes) > 0) {
        echo "<table border='1' style='border-collapse: collapse; width: 100%;'>";
        echo "<tr><th>ID</th><th>Código</th><th>Cliente</th><th>Estado</th><th>Fecha Creación</th><th>Acciones</th></tr>";

        foreach ($ordenes as $orden) {
            echo "<tr>";
            echo "<td>{$orden['id']}</td>";
            echo "<td>{$orden['orderCode']}</td>";
            echo "<td>{$orden['clientName']}</td>";
            echo "<td>{$orden['status']}</td>";
            echo "<td>{$orden['created_at']}</td>";
            echo "<td>";
            echo "<a href='http://localhost/Web%20Chacabana%202/api/get_orden.php?id={$orden['id']}' target='_blank'>Ver por ID</a> | ";
            echo "<a href='http://localhost/Web%20Chacabana%202/api/get_orden.php?orderCode={$orden['orderCode']}' target='_blank'>Ver por Código</a>";
            echo "</td>";
            echo "</tr>";
        }
        echo "</table>";
    } else {
        echo "<p style='color: red;'>❌ No hay órdenes en la base de datos.</p>";
        echo "<p><a href='http://localhost:5174/orders/create'>Crear primera orden</a></p>";
    }

} catch(Exception $e) {
    echo "<p style='color: red;'>❌ Error: " . $e->getMessage() . "</p>";
}
?>
