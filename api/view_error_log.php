<?php
// view_error_log.php - Ver el log de errores de creación de facturas

echo "<h1>Log de Errores - Creación de Facturas</h1>";
echo "<p><a href='create_factura.php'>← Volver a intentar crear factura</a></p>";
echo "<p><a href='test_invoice_form.html'>← Ir al formulario de prueba</a></p>";

$errorLog = __DIR__ . '/error_create_factura.log';

if (file_exists($errorLog)) {
    echo "<pre style='background: #ffe6e6; padding: 10px; border: 1px solid #ff9999; border-radius: 4px; max-height: 600px; overflow: auto; font-family: monospace; font-size: 12px;'>";
    $errorContent = file_get_contents($errorLog);
    echo htmlspecialchars($errorContent);
    echo "</pre>";

    echo "<p><a href='?clear=1'>Limpiar log de errores</a></p>";
} else {
    echo "<p style='color: green;'>No hay errores registrados aún.</p>";
}

if (isset($_GET['clear'])) {
    if (file_exists($errorLog)) {
        unlink($errorLog);
    }
    echo "<script>window.location.href = 'view_error_log.php';</script>";
}
?>
