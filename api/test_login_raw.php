<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL);
ini_set('display_errors', 1);

$db = new mysqli('localhost','root','', 'chacabanas2025E');
if ($db->connect_error) {
  echo json_encode(['stage'=>'connect','error'=>$db->connect_error]);
  exit;
}

$out = [];
$out['php_version'] = PHP_VERSION;
$out['mysqli_client_info'] = mysqli_get_client_info();

// Check users table exists
$res = $db->query("SHOW TABLES LIKE 'users'");
if(!$res || $res->num_rows===0){
  echo json_encode(['stage'=>'check_users','error'=>'Tabla users no existe']);
  exit;
}
$res->close();

// Fetch admin row
$res = $db->query("SELECT id, username, password, status FROM users WHERE username='admin' LIMIT 1");
if(!$res){ echo json_encode(['stage'=>'select_admin','error'=>$db->error]); exit; }
$row = $res->fetch_assoc();
$res->close();
if(!$row){ echo json_encode(['stage'=>'admin_missing','error'=>'No existe admin']); exit; }
$out['admin_row'] = $row;
$out['hash_len'] = strlen($row['password']);
$out['hash_prefix'] = substr($row['password'],0,7);

$passwordToTest = isset($_GET['pwd'])? $_GET['pwd'] : 'prueba123';
$out['testing_password'] = $passwordToTest;
$out['testing_password_hex'] = bin2hex($passwordToTest);

$verify = password_verify($passwordToTest, $row['password']);
$out['password_verify'] = $verify;

// Try begin transaction (to see if engine supports it)
try {
  $db->begin_transaction();
  $db->rollback();
  $out['transaction_supported'] = true;
} catch (Throwable $t) {
  $out['transaction_supported'] = false;
  $out['transaction_error'] = $t->getMessage();
}

// Check user_sessions table existence
$res = $db->query("SHOW TABLES LIKE 'user_sessions'");
$out['user_sessions_exists'] = ($res && $res->num_rows>0);
if($res) $res->close();

echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>