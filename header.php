<?php
// Shared page header for admin and customer pages. Set $base ('../' or '') and $title before including.
$base ??= '../';
$u = user();
?><!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= h($title ?? 'MATCHARAP') ?></title>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="<?= $base ?>css/admin.css">
<meta name="csrf" content="<?= $_SESSION['csrf'] ?>">
</head><body<?= !$u ? ' class="auth-page"' : ($u['role'] === 'admin' ? ' class="admin-dashboard"' : ' class="customer-dashboard"' ) ?>>
<?php if ($u && $u['role'] === 'admin'): ?>
<nav><span class="brand">MATCHARAP Admin</span>
<a href="<?= $base ?>admin/index.php">Dashboard</a><a href="<?= $base ?>admin/orders.php">Orders</a><a href="<?= $base ?>admin/products.php">Products</a>
<a href="<?= $base ?>admin/users.php">Customers</a><a href="<?= $base ?>admin/inbox.php">Inbox</a><a href="<?= $base ?>account.php">Account</a><a href="<?= $base ?>index.html">View shop</a>
<form method="post" action="<?= $base ?>logout.php"><?= csrf() ?><button>Log out</button></form></nav>
<?php elseif ($u): ?>
<nav class="customer"><span class="brand">MATCHARAP</span>
<a href="<?= $base ?>customer/index.php">My Dashboard</a><a href="<?= $base ?>index.html">Shop menu</a><a href="<?= $base ?>account.php">My Account</a>
<form method="post" action="<?= $base ?>logout.php"><?= csrf() ?><button>Log out</button></form></nav>
<?php endif ?>
<main>
