<?php
header('Content-Type: text/plain; charset=utf-8');
$p = isset($_GET['pwd']) ? trim($_GET['pwd']) : '';
if ($p === '') { echo "Usa: generate_hash.php?pwd=TU_CLAVE"; exit; }
$hash = password_hash($p, PASSWORD_BCRYPT);
echo "Clave: $p\nHash: $hash\nLongitud: ".strlen($hash)."\n";<?php
// Generate correct hash for admin123
$password = 'admin123';
$hash = password_hash($password, PASSWORD_DEFAULT);
echo "Hash for 'admin123': " . $hash . "\n";

// Verify
$verify = password_verify($password, $hash);
echo "Verify: " . ($verify ? 'true' : 'false') . "\n";
?>
