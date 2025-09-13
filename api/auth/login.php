<?php
require_once __DIR__ . '/utils.php';
$mysqli = db_connect();

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['username']) || empty($input['password'])) {
    json_response(['success'=>false,'error'=>'username and password required'],400);
}
$username = $input['username'];
$password = $input['password'];

$stmt = $mysqli->prepare('SELECT id, password, role FROM users WHERE username = ? LIMIT 1');
$stmt->bind_param('s', $username);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) {
    json_response(['success'=>false,'error'=>'invalid credentials'],401);
}
$stmt->bind_result($uid, $hash, $role);
$stmt->fetch();

if (!password_verify($password, $hash)) {
    json_response(['success'=>false,'error'=>'invalid credentials'],401);
}

$token = bin2hex(random_bytes(64));
$expires = date('Y-m-d H:i:s', time() + 60*60*24*7); // 7 days
$ins = $mysqli->prepare('INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)');
$ins->bind_param('iss', $uid, $token, $expires);
$ins->execute();

// set cookie
setcookie('chb_token', $token, time()+60*60*24*7, '/', '', false, true);

json_response(['success'=>true,'token'=>$token,'user'=>['id'=>$uid,'username'=>$username,'role'=>$role]]);
