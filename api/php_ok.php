<?php
header('Content-Type: application/json; charset=utf-8');
echo json_encode([
  'php_version' => PHP_VERSION,
  'time' => date('c'),
  'cwd' => getcwd(),
  'script' => __FILE__
]);
?>