<?php
// Generate hashes for all default users
$users = [
    'admin' => 'admin123',
    'manager' => 'manager123',
    'contabilidad' => 'contabilidad123',
    'operador' => 'operador123'
];

foreach ($users as $username => $pass) {
    $hash = password_hash($pass, PASSWORD_DEFAULT);
    echo "('$username', '$hash'),\n";
}
?>
