<?php
header('Content-Type: application/json; charset=utf-8');
error_reporting(E_ALL); ini_set('display_errors',1);

$out = [];
$out['php_version'] = PHP_VERSION;
$out['time'] = date('c');

$db = @new mysqli('localhost','root','', 'chacabanas2025E');
if ($db->connect_error) {
  echo json_encode(['ok'=>false,'stage'=>'connect','error'=>$db->connect_error]);
  exit;
}
$out['connect_ok'] = true;

$tables = [];
$res = $db->query("SHOW TABLES");
if($res){ while($r=$res->fetch_row()){ $tables[]=$r[0]; } $res->close(); }
$out['tables'] = $tables;

if (in_array('users',$tables)) {
  $cols=[]; $rc = $db->query("SHOW COLUMNS FROM users");
  while($rc && $c=$rc->fetch_assoc()){ $cols[]=$c['Field']; }
  if($rc) $rc->close();
  $out['users_columns']=$cols;
  $countRes = $db->query("SELECT COUNT(*) c FROM users");
  $out['users_count'] = $countRes? (int)$countRes->fetch_assoc()['c'] : null;
  if($countRes) $countRes->close();
  $admRes = $db->query("SELECT id, username, status FROM users WHERE username='admin' LIMIT 1");
  $out['admin_exists'] = ($admRes && $admRes->num_rows>0);
  if($admRes) $admRes->close();
}

echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
?>