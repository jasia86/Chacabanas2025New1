<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

echo "=== ESTRUCTURA ACTUAL DE LA TABLA FACTURAS ===\n\n";

$result = $conn->query('DESCRIBE facturas');
if ($result) {
    while($row = $result->fetch_assoc()) {
        echo $row['Field'] . ' - ' . $row['Type'] . ' - ' . ($row['Null'] == 'YES' ? 'NULL' : 'NOT NULL') . ' - ' . ($row['Default'] ? $row['Default'] : 'NO DEFAULT') . "\n";
    }
} else {
    echo 'Error al obtener la estructura: ' . $conn->error;
}

echo "\n\n=== COLUMNAS REQUERIDAS PARA LA API ===\n";
$requiredColumns = ['orden_id', 'orden_code', 'fecha_vencimiento', 'ncf', 'nota', 'terminos', 'metodo_pago', 'registrado_pago'];
$existingColumns = [];

$result = $conn->query('DESCRIBE facturas');
if ($result) {
    while($row = $result->fetch_assoc()) {
        $existingColumns[] = $row['Field'];
    }
}

$missingColumns = [];
foreach ($requiredColumns as $column) {
    if (!in_array($column, $existingColumns)) {
        $missingColumns[] = $column;
        echo "❌ FALTA: $column\n";
    } else {
        echo "✅ PRESENTE: $column\n";
    }
}

if (count($missingColumns) > 0) {
    echo "\n\n=== AGREGANDO COLUMNAS FALTANTES ===\n";
    foreach ($missingColumns as $column) {
        $sql = "";
        switch ($column) {
            case 'orden_id':
                $sql = "ALTER TABLE facturas ADD COLUMN orden_id INT NULL";
                break;
            case 'orden_code':
                $sql = "ALTER TABLE facturas ADD COLUMN orden_code VARCHAR(50) NULL";
                break;
            case 'fecha_vencimiento':
                $sql = "ALTER TABLE facturas ADD COLUMN fecha_vencimiento DATE NULL";
                break;
            case 'ncf':
                $sql = "ALTER TABLE facturas ADD COLUMN ncf VARCHAR(20) NULL";
                break;
            case 'nota':
                $sql = "ALTER TABLE facturas ADD COLUMN nota TEXT NULL";
                break;
            case 'terminos':
                $sql = "ALTER TABLE facturas ADD COLUMN terminos TEXT NULL";
                break;
            case 'metodo_pago':
                $sql = "ALTER TABLE facturas ADD COLUMN metodo_pago VARCHAR(50) DEFAULT 'Efectivo'";
                break;
            case 'registrado_pago':
                $sql = "ALTER TABLE facturas ADD COLUMN registrado_pago TINYINT DEFAULT 0";
                break;
        }

        if ($sql && $conn->query($sql)) {
            echo "✅ Agregada columna: $column\n";
        } else {
            echo "❌ Error agregando columna $column: " . $conn->error . "\n";
        }
    }
} else {
    echo "\n🎉 Todas las columnas necesarias están presentes!\n";
}

$conn->close();
?>
