<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL); ini_set('display_errors',1);

$raw = file_get_contents('php://input');
$data = json_decode($raw,true);
$login = trim($data['login'] ?? '');
$password = $data['password'] ?? '';

if($login===''||$password===''){ http_response_code(400); echo json_encode(['error'=>'faltan datos']); exit; }

$db = @new mysqli('localhost','root','', 'chacabanas2025E');
if($db->connect_error){ http_response_code(500); echo json_encode(['error'=>'db','details'=>$db->connect_error]); exit; }

$sql = "SELECT id, username, password, role, status FROM users WHERE (username=? OR email=?) LIMIT 1";
$st = $db->prepare($sql);
if(!$st){ http_response_code(500); echo json_encode(['error'=>'prepare','details'=>$db->error]); exit; }
$st->bind_param('ss',$login,$login);
if(!$st->execute()){ http_response_code(500); echo json_encode(['error'=>'execute','details'=>$st->error]); exit; }
$res = $st->get_result();
$row = $res? $res->fetch_assoc():null;
$st->close();
if(!$row){ http_response_code(401); echo json_encode(['error'=>'no existe usuario']); exit; }
if($row['status']!=='active'){ http_response_code(401); echo json_encode(['error'=>'inactivo']); exit; }
if(!password_verify($password,$row['password'])){ http_response_code(401); echo json_encode(['error'=>'password incorrecta']); exit; }

// Generar token simple
$token = bin2hex(random_bytes(16));

// Intentar guardar sesión si la tabla existe (opcional)
try {
		$chk = $db->query("SHOW TABLES LIKE 'user_sessions'");
		if ($chk && $chk->num_rows > 0) {
				$chk->close();
				@$db->query("INSERT INTO user_sessions (user_id, session_token, expires_at) VALUES (".$row['id'].", '".$db->real_escape_string($token)."', DATE_ADD(NOW(), INTERVAL 24 HOUR))");
		}
} catch (Throwable $e) { /* ignorar */ }

echo json_encode([
	'success'=>true,
	'user'=>[ 'id'=>$row['id'],'username'=>$row['username'],'role'=>$row['role'] ],
	'token'=>$token,
	'expiresAt'=>date('Y-m-d H:i:s', time()+86400)
]);