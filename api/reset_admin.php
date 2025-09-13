<?php
// reset_admin.php?pwd=claveNueva  (default: admin123)
header('Content-Type: application/json; charset=utf-8');
$pwd = isset($_GET['pwd']) && $_GET['pwd'] !== '' ? $_GET['pwd'] : 'admin123';

$mysqli = @new mysqli('localhost','root','', 'chacabanas2025E');
if ($mysqli->connect_error) {
  http_response_code(500);
  echo json_encode(['error'=>'db_connect','details'=>$mysqli->connect_error]);
  exit;
}

$hash = password_hash($pwd, PASSWORD_BCRYPT);

// Ensure user exists (INSERT or UPDATE)
$mysqli->query("INSERT INTO users (username,email,password,full_name,role,status) VALUES ('admin','admin@example.com','$hash','Administrador','admin','active') ON DUPLICATE KEY UPDATE password=VALUES(password), role='admin', status='active'");

if ($mysqli->error) {
  http_response_code(500);
  echo json_encode(['error'=>'query','details'=>$mysqli->error]);
  exit;
}

$res = $mysqli->query("SELECT id, username, LENGTH(password) hash_len, password FROM users WHERE username='admin' LIMIT 1");
$row = $res? $res->fetch_assoc():null;
if ($res) $res->close();

echo json_encode([
  'ok'=>true,
  'set_password'=>$pwd,
  'hash_len'=>$row['hash_len'] ?? null,
  'hash_prefix'=>isset($row['password'])? substr($row['password'],0,7):null,
  'next_test_url'=>"test_login_manual.php?u=admin&p=" . urlencode($pwd)
], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);