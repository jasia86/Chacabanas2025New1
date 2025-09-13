<?php
header('Content-Type: application/json; charset=utf-8');
$servername = 'localhost';
$username = 'root';
$password = '';
$dbname = 'chacabanas2025E';

$out = [ 'db' => $dbname ];
$conn = @new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) { echo json_encode(['error'=>'DB connect','details'=>$conn->connect_error]); exit; }

// Get table list
$tables = [];
$res = $conn->query("SHOW TABLES");
if ($res) { while($r=$res->fetch_row()){ $tables[]=$r[0]; } $res->close(); }
$out['tables'] = $tables;

if (in_array('users',$tables)) {
  // Columns
  $cols=[]; $pk=[];
  $res = $conn->query("SHOW COLUMNS FROM users");
  while($res && $row=$res->fetch_assoc()){ $cols[]=$row; }
  if ($res) $res->close();
  $out['users_columns']=$cols;
  // First 5 rows
  $res = $conn->query("SELECT * FROM users LIMIT 5");
  $rows=[]; if ($res){ while($row=$res->fetch_assoc()){ $rows[]=$row; } $res->close(); }
  $out['users_rows']=$rows;
}
if (in_array('user_sessions',$tables)) {
  $res = $conn->query("SHOW COLUMNS FROM user_sessions");
  $usc=[]; while($res && $row=$res->fetch_assoc()){ $usc[]=$row; }
  if ($res) $res->close();
  $out['user_sessions_columns']=$usc;
  $res = $conn->query("SELECT COUNT(*) c FROM user_sessions");
  $cnt = $res? $res->fetch_assoc()['c']:0; if($res) $res->close();
  $out['user_sessions_count']=$cnt;
}

// Detect password column name preference
$pwdCol = null;
foreach(['password','password_hash'] as $c){
  foreach($out['users_columns']??[] as $col){ if($col['Field']===$c){ $pwdCol=$c; break 2; } }
}
$out['detected_password_column']=$pwdCol;

// Suggested next steps logic
if (!in_array('users',$tables)) {
  $out['suggestion']='Crear tabla users';
} else if(!$pwdCol){
  $out['suggestion']='Añadir columna password VARCHAR(255) NOT NULL';
} else if (empty($out['users_rows'])) {
  $out['suggestion']='Insertar usuario admin';
} else {
  $hasAdmin=false; foreach($out['users_rows'] as $r){ if(strtolower($r['username'])==='admin'){ $hasAdmin=true; break; } }
  if(!$hasAdmin){ $out['suggestion']='Insertar usuario admin'; }
  else { $out['suggestion']='Admin existe'; }
}

echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
