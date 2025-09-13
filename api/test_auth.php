<?php
// Script de prueba del endpoint de login (accesible desde navegador)
header('Content-Type: application/json');

// Solo procesar si hay parámetros GET para testing
if (isset($_GET['test'])) {
    $servername = "localhost";
    $username = "root";
    $password = "";
    $dbname = "chacabanas2025E";

    $conn = new mysqli($servername, $username, $password, $dbname);

    if ($conn->connect_error) {
        echo json_encode(['error' => 'Database connection failed']);
        exit;
    }

    // Test específico solicitado
    if ($_GET['test'] === 'users') {
        $result = $conn->query("SELECT id, username, email, role, status FROM users ORDER BY id");
        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }
        echo json_encode(['users' => $users]);
    } elseif ($_GET['test'] === 'verify' && isset($_GET['user']) && isset($_GET['pass'])) {
        $stmt = $conn->prepare("SELECT password FROM users WHERE username = ?");
        $stmt->bind_param("s", $_GET['user']);
        $stmt->execute();
        $stmt->bind_result($hash);
        $stmt->fetch();

        if ($hash) {
            $verify = password_verify($_GET['pass'], $hash);
            echo json_encode([
                'user' => $_GET['user'],
                'verify' => $verify ? 'true' : 'false',
                'hash_preview' => substr($hash, 0, 20) . '...'
            ]);
        } else {
            echo json_encode(['error' => 'User not found']);
        }
        $stmt->close();
    }

    $conn->close();
    exit;
}

// Si no hay parámetros, mostrar información de uso
echo json_encode([
    'message' => 'Login Test Endpoint',
    'usage' => [
        'Ver usuarios' => '?test=users',
        'Verificar contraseña' => '?test=verify&user=admin&pass=admin123',
        'API Login' => 'POST con JSON {"login":"admin","password":"admin123"}'
    ],
    'credentials' => [
        'admin' => 'admin123',
        'manager' => 'manager123',
        'contabilidad' => 'contabilidad123',
        'operador' => 'operador123'
    ]
]);
?>
