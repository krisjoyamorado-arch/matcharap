<?php
// Database settings.
// On Railway these come from the MySQL service variables (MYSQLHOST, MYSQLPORT, ...) or MYSQL_URL.
// On XAMPP nothing is set, so the local defaults below are used.
$url = getenv('MYSQL_URL') ? parse_url(getenv('MYSQL_URL')) : [];
define('DB_HOST', getenv('MYSQLHOST') ?: ($url['host'] ?? 'localhost'));
define('DB_PORT', getenv('MYSQLPORT') ?: ($url['port'] ?? '3306'));
define('DB_NAME', getenv('MYSQLDATABASE') ?: (isset($url['path']) ? ltrim($url['path'], '/') : 'matcharap'));
define('DB_USER', getenv('MYSQLUSER') ?: ($url['user'] ?? 'root'));
define('DB_PASS', getenv('MYSQLPASSWORD') ?: ($url['pass'] ?? ''));

// The first admin is created on initial database setup. Set ADMIN_PASSWORD before setup.
define('ADMIN_EMAIL', getenv('ADMIN_EMAIL') ?: 'admin@gmail.com');
define('ADMIN_PASSWORD', getenv('ADMIN_PASSWORD') ?: '');

const CATEGORIES = ['Matcha Drinks', 'Coffee Fusions', 'Matcha Pastries', 'Matcha Desserts', 'Matcha Ice Cream', 'Wholesale/Packs'];
const STATUSES = ['New', 'Preparing', 'Out for delivery', 'Completed', 'Cancelled'];
