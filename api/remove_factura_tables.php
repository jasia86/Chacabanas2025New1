<?php
// remove_factura_tables.php - Dev helper to drop factura_lineas and factura_pagos safely (requires local DB access)

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die('DB connection failed: ' . $conn->connect_error);
}

echo "Preparing to drop tables factura_lineas and factura_pagos in database $dbname\n";

// Safety prompt: require a query param ?confirm=yes to actually drop
$confirm = isset($_GET['confirm']) && $_GET['confirm'] === 'yes';
if (!$confirm) {
    echo "Not confirmed. To run: remove_factura_tables.php?confirm=yes\n";
    exit;
}

// Disable foreign key checks, drop tables if exist, re-enable checks
$conn->query('SET FOREIGN_KEY_CHECKS = 0');
$tables = ['factura_lineas', 'factura_pagos'];
foreach ($tables as $t) {
    $res = $conn->query("SHOW TABLES LIKE '" . $conn->real_escape_string($t) . "'");
    if ($res && $res->num_rows > 0) {
        if ($conn->query("DROP TABLE `" . $conn->real_escape_string($t) . "`")) {
            echo "Dropped table: $t\n";
        } else {
            echo "Failed to drop $t: " . $conn->error . "\n";
        }
    } else {
        echo "Table $t does not exist, skipping.\n";
    }
}
$conn->query('SET FOREIGN_KEY_CHECKS = 1');

echo "Done.\n";
$conn->close();
?>
