<?php
// Run via CLI or browser: ?p=plain to show plain text
if (php_sapi_name() === 'cli') {
    if ($argc < 2) { echo "Usage: php generate_hash.php password\n"; exit(1); }
    echo password_hash($argv[1], PASSWORD_DEFAULT) . "\n";
    exit;
}
$p = $_GET['p'] ?? '';
if (!$p) { echo "pass param 'p' required"; exit; }
echo htmlspecialchars(password_hash($p, PASSWORD_DEFAULT));
