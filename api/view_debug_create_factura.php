<?php
// view_debug_create_factura.php - Ver el log de debug de creación de facturas

echo "<h1>Debug Log - Creación de Facturas</h1>";
echo "<p><a href='create_factura.php'>← Volver a crear factura</a></p>";

$logFile = __DIR__ . '/debug_create_factura.log';

if (file_exists($logFile)) {
    echo "<pre style='background: #f5f5f5; padding: 10px; border: 1px solid #ccc; max-height: 600px; overflow: auto;'>";
    $logContent = file_get_contents($logFile);
    echo htmlspecialchars($logContent);
    echo "</pre>";

    echo "<p><a href='?clear=1'>Limpiar log</a></p>";
} else {
    echo "<p>No hay log disponible aún. Intenta crear una factura primero.</p>";
}

if (isset($_GET['clear'])) {
    if (file_exists($logFile)) {
        unlink($logFile);
    }
    echo "<script>window.location.href = 'view_debug_create_factura.php';</script>";
}
?>
