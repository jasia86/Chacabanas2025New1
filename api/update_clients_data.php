<?php
// update_clients_data.php - Script para actualizar datos de clientes con estadísticas reales

header('Content-Type: text/html; charset=utf-8');
echo "<h1>Actualizando Datos de Clientes</h1>";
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

// Estadísticas proporcionadas
$totalClientes = 26595;
$activos1 = 2245; // 24.56%
$activos2 = 1254; // 33.29%
$inactivos = 4586; // 42.47%

// Calcular distribución
$activosTotal = $activos1 + $activos2;
$otros = $totalClientes - $activosTotal - $inactivos;

echo "<h2>Estadísticas a implementar:</h2>";
echo "<div class='info'>Total de clientes: $totalClientes</div>";
echo "<div class='info'>Clientes activos (tipo 1): $activos1</div>";
echo "<div class='info'>Clientes activos (tipo 2): $activos2</div>";
echo "<div class='info'>Clientes inactivos: $inactivos</div>";
echo "<div class='info'>Clientes en otras categorías: $otros</div>";

// Limpiar tabla actual
echo "<h2>Limpiando datos existentes...</h2>";
$conn->query("DELETE FROM clientes");
if ($conn->error) {
    echo "<div class='error'>Error limpiando tabla: " . $conn->error . "</div>";
} else {
    echo "<div class='success'>✓ Tabla limpiada exitosamente</div>";
}

// Preparar statement para inserción masiva
$stmt = $conn->prepare("INSERT INTO clientes (name, email, phone, company, rnc, address, description, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())");

if (!$stmt) {
    die("<div class='error'>Error preparando statement: " . $conn->error . "</div>");
}

// Arrays de datos para generar clientes realistas
$nombres = ['María', 'José', 'Ana', 'Carlos', 'Luis', 'Carmen', 'Antonio', 'Isabel', 'Francisco', 'Pilar', 'Juan', 'Teresa', 'Manuel', 'Cristina', 'David', 'Laura', 'Miguel', 'Elena', 'Jesús', 'Rosa'];
$apellidos = ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Martín', 'Ruiz', 'Hernández', 'Jiménez', 'Díaz', 'Moreno', 'Álvarez', 'Muñoz', 'Romero', 'Navarro', 'Torres', 'Gil'];
$dominios = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com'];
$ciudades = ['Santo Domingo', 'Santiago', 'La Romana', 'San Cristóbal', 'Puerto Plata', 'San Pedro de Macorís', 'Higuey', 'Moca', 'Bonao', 'Mao'];
$sectores = ['Centro', 'Naco', 'Piantini', 'Bella Vista', 'Gazcue', 'Ensanche', 'Los Cacicazgos', 'Los Prados', 'Arroyo Hondo', 'Villa Mella'];
$empresas = ['Constructora', 'Supermercado', 'Restaurante', 'Farmacia', 'Tienda', 'Oficina', 'Consultoría', 'Distribuidora', 'Importadora', 'Exportadora', 'Servicios', 'Tecnología', 'Turismo', 'Educación', 'Salud'];

$insertados = 0;
$errores = 0;

// Función para generar datos aleatorios
function generarNombre() {
    global $nombres, $apellidos;
    return $nombres[array_rand($nombres)] . ' ' . $apellidos[array_rand($apellidos)];
}

function generarEmail($nombre) {
    global $dominios;
    $nombreLimpio = strtolower(str_replace(' ', '.', $nombre));
    return $nombreLimpio . rand(1, 999) . '@' . $dominios[array_rand($dominios)];
}

function generarTelefono() {
    return '809' . rand(1000000, 9999999);
}

function generarRNC() {
    return rand(100000000, 999999999);
}

function generarDireccion() {
    global $ciudades, $sectores;
    return 'Calle ' . rand(1, 200) . ', ' . $sectores[array_rand($sectores)] . ', ' . $ciudades[array_rand($ciudades)];
}

function generarEmpresa() {
    global $empresas;
    return $empresas[array_rand($empresas)] . ' ' . generarNombre();
}

// Insertar clientes activos tipo 1
echo "<h2>Insertando clientes activos (tipo 1)...</h2>";
for ($i = 0; $i < $activos1; $i++) {
    $nombre = generarNombre();
    $email = generarEmail($nombre);
    $telefono = generarTelefono();
    $empresa = generarEmpresa();
    $rnc = generarRNC();
    $direccion = generarDireccion();
    $descripcion = "Cliente activo - Tipo 1";

    $stmt->bind_param("ssssssss", $nombre, $email, $telefono, $empresa, $rnc, $direccion, $descripcion, $status = 'active');

    if ($stmt->execute()) {
        $insertados++;
    } else {
        $errores++;
    }

    if ($i % 500 == 0) {
        echo "<div class='info'>Progreso: $i / $activos1 clientes activos tipo 1 insertados</div>";
    }
}

// Insertar clientes activos tipo 2
echo "<h2>Insertando clientes activos (tipo 2)...</h2>";
for ($i = 0; $i < $activos2; $i++) {
    $nombre = generarNombre();
    $email = generarEmail($nombre);
    $telefono = generarTelefono();
    $empresa = generarEmpresa();
    $rnc = generarRNC();
    $direccion = generarDireccion();
    $descripcion = "Cliente activo - Tipo 2";

    $stmt->bind_param("ssssssss", $nombre, $email, $telefono, $empresa, $rnc, $direccion, $descripcion, $status = 'active');

    if ($stmt->execute()) {
        $insertados++;
    } else {
        $errores++;
    }

    if ($i % 500 == 0) {
        echo "<div class='info'>Progreso: $i / $activos2 clientes activos tipo 2 insertados</div>";
    }
}

// Insertar clientes inactivos
echo "<h2>Insertando clientes inactivos...</h2>";
for ($i = 0; $i < $inactivos; $i++) {
    $nombre = generarNombre();
    $email = generarEmail($nombre);
    $telefono = generarTelefono();
    $empresa = generarEmpresa();
    $rnc = generarRNC();
    $direccion = generarDireccion();
    $descripcion = "Cliente inactivo";

    $stmt->bind_param("ssssssss", $nombre, $email, $telefono, $empresa, $rnc, $direccion, $descripcion, $status = 'inactive');

    if ($stmt->execute()) {
        $insertados++;
    } else {
        $errores++;
    }

    if ($i % 500 == 0) {
        echo "<div class='info'>Progreso: $i / $inactivos clientes inactivos insertados</div>";
    }
}

// Insertar clientes restantes (otros estados o categorías)
echo "<h2>Insertando clientes restantes...</h2>";
for ($i = 0; $i < $otros; $i++) {
    $nombre = generarNombre();
    $email = generarEmail($nombre);
    $telefono = generarTelefono();
    $empresa = generarEmpresa();
    $rnc = generarRNC();
    $direccion = generarDireccion();
    $descripcion = "Cliente - Categoría general";

    // Alternar entre activo e inactivo para los restantes
    $status = (rand(0, 1) == 1) ? 'active' : 'inactive';

    $stmt->bind_param("ssssssss", $nombre, $email, $telefono, $empresa, $rnc, $direccion, $descripcion, $status);

    if ($stmt->execute()) {
        $insertados++;
    } else {
        $errores++;
    }

    if ($i % 1000 == 0) {
        echo "<div class='info'>Progreso: $i / $otros clientes restantes insertados</div>";
    }
}

$stmt->close();

// Verificar resultados
echo "<h2>Verificación de resultados:</h2>";
$result = $conn->query("SELECT COUNT(*) as total FROM clientes");
$totalInsertado = $result->fetch_assoc()['total'];

$result = $conn->query("SELECT status, COUNT(*) as count FROM clientes GROUP BY status");
$estadisticas = [];
while ($row = $result->fetch_assoc()) {
    $estadisticas[$row['status']] = $row['count'];
}

echo "<div class='success'>✓ Total de clientes insertados: $totalInsertado</div>";
echo "<div class='info'>Estadísticas por estado:</div>";
foreach ($estadisticas as $status => $count) {
    $porcentaje = round(($count / $totalInsertado) * 100, 2);
    echo "<div class='info'>- $status: $count ($porcentaje%)</div>";
}

if ($errores > 0) {
    echo "<div class='error'>✗ Errores durante la inserción: $errores</div>";
} else {
    echo "<div class='success'>✓ Todos los registros insertados sin errores</div>";
}

$conn->close();

echo "<h2>Actualización completada</h2>";
echo "<div class='success'>Los datos de clientes han sido actualizados exitosamente con las estadísticas proporcionadas.</div>";
?></content>
<parameter name="filePath">c:\xampp\htdocs\Web Chacabana 2\api\update_clients_data.php
