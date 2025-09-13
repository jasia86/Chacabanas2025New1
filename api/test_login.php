<?php
header('Content-Type: application/json');
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(['error' => 'Connection failed: ' . $conn->connect_error]);
    exit;
}

// Test login with admin/admin123
$login = 'admin';
$pass = 'admin123';

$stmt = $conn->prepare("SELECT id, username, password, role FROM users WHERE username = ?");
$stmt->bind_param('s', $login);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    $stmt->bind_result($id, $user, $hash, $role);
    $stmt->fetch();
    $verify = password_verify($pass, $hash);
    echo json_encode([
        'user' => $user,
        'role' => $role,
        'hash' => substr($hash, 0, 10) . '...',
        'verify' => $verify ? 'true' : 'false'
    ]);
} else {
    echo json_encode(['error' => 'User not found']);
}

$stmt->close();
$conn->close();
?>
