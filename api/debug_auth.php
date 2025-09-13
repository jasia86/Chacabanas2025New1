<?php
header('Content-Type: application/json');

$servername = 'localhost';
$username = 'root';
$password = '';
$dbname = 'chacabanas2025E';

$out = [ 'ok' => false ];

$conn = @new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'DB connect error', 'details' => $conn->connect_error]);
    exit;
}

// Detect which password column exists
$pwdColumn = null;
$columns = [];
$resCols = $conn->query("SHOW COLUMNS FROM users");
if ($resCols) {
    while ($row = $resCols->fetch_assoc()) {
        $columns[] = $row['Field'];
        if ($row['Field'] === 'password') { $pwdColumn = 'password'; }
        if ($row['Field'] === 'password_hash' && !$pwdColumn) { $pwdColumn = 'password_hash'; }
    }
    $resCols->close();
}

if (!$pwdColumn) {
    echo json_encode(['error' => 'No password column (password / password_hash) found', 'columns' => $columns]);
    exit;
}

$stmt = $conn->prepare("SELECT id, username, email, full_name, role, status, `".$pwdColumn."` AS pwd FROM users WHERE username='admin' LIMIT 1");
if (!$stmt) {
    echo json_encode(['error' => 'Prepare failed', 'details' => $conn->error]);
    exit;
}
$stmt->execute();
$result = $stmt->get_result();
$admin = $result->fetch_assoc();
$stmt->close();

if (!$admin) {
    echo json_encode([
        'error' => 'Admin user not found',
        'columns' => $columns,
        'password_column' => $pwdColumn
    ]);
    exit;
}

$hash = $admin['pwd'];
$testPassword = 'admin123';
$verify = password_verify($testPassword, $hash);

$out = [
    'ok' => true,
    'columns' => $columns,
    'password_column_used' => $pwdColumn,
    'admin' => [
        'id' => $admin['id'],
        'username' => $admin['username'],
        'email' => $admin['email'],
        'role' => $admin['role'],
        'status' => $admin['status'],
        'hash_length' => strlen($hash),
        'hash_prefix' => substr($hash,0,7)
    ],
    'password_verify_admin123' => $verify,
    'login_endpoint_db' => $dbname
];

// Provide fix suggestions if verify fails
if (!$verify) {
    $out['suggest_fix_sql'] = [
        "DELETE FROM users WHERE username='admin' LIMIT 1;",
        "SET @h = '" . password_hash('admin123', PASSWORD_BCRYPT) . "';",
        "INSERT INTO users (username,email,password,full_name,role,status) VALUES ('admin','admin@example.com',@h,'Administrador','admin','active');"
    ];
}

echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
