<?php
require '../includes/auth.php';
admin_only();
$title = 'Inbox | MATCHARAP Admin';
require '../includes/header.php';
echo '<h1>Inbox</h1>';
$messages = query('SELECT * FROM messages ORDER BY id DESC')->fetchAll();
if (!$messages) echo '<div class="box">No messages yet.</div>';
foreach ($messages as $m): ?>
<div class="box"><b><?= h($m['subject']) ?></b><br><?= h($m['name']) ?> (<?= h($m['email']) ?>), <?= h($m['created']) ?><p><?= h($m['body']) ?></p></div>
<?php endforeach ?>
<h2>Newsletter subscribers</h2><div class="box"><?php foreach (query('SELECT email FROM subscribers') as $s) echo h($s['email']), '<br>'; ?></div>
