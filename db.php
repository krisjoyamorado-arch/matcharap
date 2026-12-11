<?php
require_once __DIR__ . '/config.php';

function db(): PDO {
    static $pdo;
    if ($pdo) return $pdo;
    $pdo = new PDO('mysql:host=' . DB_HOST . ';port=' . DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4', DB_USER, DB_PASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    install_if_needed($pdo);
    return $pdo;
}

// Creates the tables, the menu and the first admin the first time the site runs on an empty database.
function install_if_needed(PDO $pdo): void {
    if ($pdo->query("SHOW TABLES LIKE 'users'")->fetch()) return;
    if (ADMIN_PASSWORD === '') {
        throw new RuntimeException('Set the ADMIN_PASSWORD environment variable before initializing the database.');
    }
    $sql = file_get_contents(__DIR__ . '/database.sql');
    foreach (preg_split('/;\s*\n/', $sql) as $statement) {
        if (trim($statement) !== '') $pdo->exec($statement);
    }
    $pdo->prepare("INSERT INTO users (full_name, email, password, role) VALUES ('MATCHARAP Admin', ?, ?, 'admin')")
        ->execute([strtolower(ADMIN_EMAIL), password_hash(ADMIN_PASSWORD, PASSWORD_DEFAULT)]);
}

function query(string $sql, array $params = []): PDOStatement {
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}
