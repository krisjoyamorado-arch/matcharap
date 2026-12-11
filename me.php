<?php
// Tells the shop page who is logged in, and gives it the token it needs for POST requests.
require '../includes/api.php';
$u = user();
echo json_encode(['user' => $u ? ['name' => $u['full_name'], 'email' => $u['email'], 'role' => $u['role']] : null, 'csrf' => $_SESSION['csrf']]);
