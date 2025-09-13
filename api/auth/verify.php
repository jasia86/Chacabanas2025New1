<?php
require_once __DIR__ . '/utils.php';
$mysqli = db_connect();

$token = get_bearer_token();
if (!$token) json_response(['success'=>false,'error'=>'no token provided'],401);

$stmt = $mysqli->prepare('SELECT s.user_id, s.expires_at, u.username, u.role FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? LIMIT 1');
$stmt->bind_param('s', $token);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows === 0) json_response(['success'=>false,'error'=>'invalid token'],401);
$stmt->bind_result($user_id, $expires_at, $username, $role);
$stmt->fetch();

if (strtotime($expires_at) < time()) {
    // expired, delete
    $del = $mysqli->prepare('DELETE FROM sessions WHERE token = ?');
    $del->bind_param('s', $token);
    $del->execute();
    json_response(['success'=>false,'error'=>'token expired'],401);
}

// refresh expiry
$new_expires = date('Y-m-d H:i:s', time() + 60*60*24*7);
$upd = $mysqli->prepare('UPDATE sessions SET expires_at = ? WHERE token = ?');
$upd->bind_param('ss', $new_expires, $token);
$upd->execute();

json_response(['success'=>true,'user'=>['id'=>$user_id,'username'=>$username,'role'=>$role]]);
