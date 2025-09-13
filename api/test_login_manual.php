<?php
header('Content-Type: application/json; charset=utf-8');
// USO: test_login_manual.php?u=admin&p=Clave (si hay # usar %23)
$u = isset($_GET['u']) ? trim($_GET['u']) : '';
$p = isset($_GET['p']) ? $_GET['p'] : '';

$conn = @new mysqli('localhost','root','', 'chacabanas2025E');
if ($conn->connect_error) {
  http_response_code(500);
  echo json_encode(['error'=>'db','details'=>$conn->connect_error]);
  exit;
}

if ($u==='') { echo json_encode(['error'=>'falta u']); exit; }
if ($p==='') { echo json_encode(['error'=>'falta p']); exit; }

$stmt = $conn->prepare("SELECT id, username, password, status FROM users WHERE username=? LIMIT 1");
if(!$stmt){ echo json_encode(['error'=>'prepare','details'=>$conn->error]); exit; }
$stmt->bind_param('s',$u);
$stmt->execute();
$res = $stmt->get_result();
$row = $res->fetch_assoc();
$stmt->close();

if(!$row){ echo json_encode(['ok'=>false,'reason'=>'no_user']); exit; }
if($row['status']!=='active'){ echo json_encode(['ok'=>false,'reason'=>'inactive']); exit; }

$hash = $row['password'];
$verify = password_verify($p, $hash);

echo json_encode([
  'ok'=>$verify,
  'user_id'=>$row['id'],
  'username'=>$row['username'],
  'input_password_length'=>strlen($p),
  'input_password_hex'=>bin2hex($p),
  'hash_len'=>strlen($hash),
  'hash_prefix'=>substr($hash,0,7),
  'rehash_recommended'=> password_needs_rehash($hash, PASSWORD_BCRYPT, ['cost'=>10]) ? true : false
]);