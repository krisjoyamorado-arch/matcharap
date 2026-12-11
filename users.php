<?php
require '../includes/auth.php';
admin_only();
$rows = query("SELECT u.id, u.full_name, u.email, u.role, u.created, COUNT(o.id) AS orders, COALESCE(SUM(o.total),0) AS spent
               FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id ORDER BY u.role, u.id DESC")->fetchAll();
$title = 'Customers | MATCHARAP Admin';
require '../includes/header.php';
?>
<h1>Registered accounts</h1>
<div class="box"><table><tr><th>Name<th>Gmail<th>Role<th>Orders<th>Total spent<th>Joined</tr>
<?php foreach ($rows as $r): ?>
<tr><td><?= h($r['full_name']) ?><td><?= h($r['email']) ?><td><?= h(ucfirst($r['role'])) ?><td><?= (int) $r['orders'] ?><td>₱<?= number_format($r['spent'], 2) ?><td><?= h($r['created']) ?></tr>
<?php endforeach ?></table></div>
