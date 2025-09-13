<?php
header('Content-Type: application/json');
ini_set('display_errors',1); error_reporting(E_ALL);
$raw = file_get_contents('php://input');
$out = [
    'raw' => $raw,
    'get' => $_GET,
    'post' => $_POST,
    'server' => [
        'REMOTE_ADDR' => $_SERVER['REMOTE_ADDR'] ?? null,
        'HTTP_USER_AGENT' => $_SERVER['HTTP_USER_AGENT'] ?? null,
        'REQUEST_METHOD' => $_SERVER['REQUEST_METHOD'] ?? null,
        'REQUEST_URI' => $_SERVER['REQUEST_URI'] ?? null,
    ]
];
echo json_encode($out);

?>
