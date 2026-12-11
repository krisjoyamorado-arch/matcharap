<?php
require_once __DIR__ . '/db.php';
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);
$_SESSION['csrf'] ??= bin2hex(random_bytes(16));

// Every POST must carry the token, either as a form field or as an X-CSRF header (fetch requests).
if ($_SERVER['REQUEST_METHOD'] === 'POST' && !hash_equals($_SESSION['csrf'], $_POST['csrf'] ?? $_SERVER['HTTP_X_CSRF'] ?? '')) {
    http_response_code(400);
    exit('Your session expired. Go back and refresh the page.');
}

function h($v): string { return htmlspecialchars((string) $v); }
function csrf(): string { return '<input type="hidden" name="csrf" value="' . $_SESSION['csrf'] . '">'; }
function go(string $to): never { header("Location: $to"); exit; }
function user(): ?array { return $_SESSION['user'] ?? null; }

// Only @gmail.com addresses are accepted anywhere on the site
function is_gmail(string $email): bool { return (bool) preg_match('/^[a-z0-9._%+-]+@gmail\.com$/i', $email); }

function home_for(array $u): string { return $u['role'] === 'admin' ? 'admin/index.php' : 'customer/index.php'; }

// Page guards. $base is the path back to the site root from the current folder.
function admin_only(string $base = '../'): void {
    if ((user()['role'] ?? '') !== 'admin') go($base . 'login.php');
}
function customer_only(string $base = '../'): void {
    $u = user();
    if (!$u) go($base . 'login.php');
    if ($u['role'] !== 'customer') go($base . home_for($u));
}
