<?php
require_once __DIR__ . '/utils.php';
$mysqli = db_connect();

$token = get_bearer_token();
if ($token) {
    $del = $mysqli->prepare('DELETE FROM sessions WHERE token = ?');
    $del->bind_param('s', $token);
    $del->execute();
}

setcookie('chb_token', '', time() - 3600, '/', '', false, true);
json_response(['success'=>true,'message'=>'logged out']);
