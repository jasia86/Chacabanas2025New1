<?php
// Update admin password to admin123
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "chacabanas2025E";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

// Generate hash for admin123
$new_password = 'admin123';
$hash = password_hash($new_password, PASSWORD_DEFAULT);

echo "New hash for 'admin123': " . $hash . "\n";

// Update the admin user
$stmt = $conn->prepare("UPDATE users SET password = ? WHERE username = 'admin'");
$stmt->bind_param('s', $hash);
if ($stmt->execute()) {
    echo "Password updated successfully for admin.\n";
} else {
    echo "Error updating password: " . $stmt->error . "\n";
}

$stmt->close();
$conn->close();
?>
