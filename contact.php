<?php
require '../includes/api.php';
$values = required(input(), 'name', 'email', 'subject', 'body');
if (!is_gmail($values[1])) fail('Only @gmail.com email addresses are allowed.');
query('INSERT INTO messages (name, email, subject, body) VALUES (?,?,?,?)', $values);
echo '{"ok":true}';
