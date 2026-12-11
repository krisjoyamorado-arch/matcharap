<?php
require '../includes/api.php';
[$email] = required(input(), 'email');
if (!is_gmail($email)) fail('Only @gmail.com email addresses are allowed.');
query('INSERT IGNORE INTO subscribers (email) VALUES (?)', [strtolower($email)]);
echo '{"ok":true}';
