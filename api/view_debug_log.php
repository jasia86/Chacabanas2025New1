<?php
// view_debug_log.php - Ver el log de debug de las llamadas a la API

echo "<h1>Debug Log de Llamadas a la API</h1>";
echo "<p><a href='debug_api_calls.php'>← Volver al debug</a></p>";

$logFile = __DIR__ . '/api_debug.log';

if (file_exists($logFile)) {
    echo "<pre style='background: #f5f5f5; padding: 10px; border: 1px solid #ccc;'>";
    $logContent = file_get_contents($logFile);
    echo htmlspecialchars($logContent);
    echo "</pre>";

    echo "<p><a href='?clear=1'>Limpiar log</a></p>";
} else {
    echo "<p>No hay log disponible aún.</p>";
}

if (isset($_GET['clear'])) {
    if (file_exists($logFile)) {
        unlink($logFile);
    }
    echo "<script>window.location.href = 'view_debug_log.php';</script>";
}
?>
