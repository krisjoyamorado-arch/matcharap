<?php
require '../includes/api.php';
$u = user();
if (!$u) fail('Please log in to place an order.', 401);
if ($u['role'] !== 'customer') fail('Admin accounts cannot place orders. Log in as a customer.', 403);

$data = input();
[$name, $phone, $payment, $address] = required($data, 'name', 'phone', 'payment', 'address');
$items = [];
$subtotal = 0;
foreach (array_slice((array) ($data['items'] ?? []), 0, 100) as $line) {
    $qty = (int) ($line['quantity'] ?? 0);
    $p = query('SELECT title, price FROM products WHERE id = ? AND active = 1', [(string) ($line['productId'] ?? '')])->fetch();
    if (!$p || $qty < 1 || $qty > 99) fail('An item in your cart is no longer available.');
    $options = mb_substr(implode(', ', array_filter((array) ($line['options'] ?? []), 'is_string')), 0, 200);
    $items[] = [$p['title'], $p['price'], $qty, $options];
    $subtotal += $p['price'] * $qty; // price comes from the database, never from the browser
}
if (!$items) fail('Your cart is empty.');
$total = round($subtotal + 60 - (($data['promo'] ?? '') === 'MATCHA10' ? $subtotal * 0.10 : 0), 2);
db()->beginTransaction();
query('INSERT INTO orders (user_id, name, phone, payment, address, total) VALUES (?,?,?,?,?,?)', [$u['id'], $name, $phone, $payment, $address, $total]);
$id = (int) db()->lastInsertId();
foreach ($items as $i) query('INSERT INTO order_items (order_id, title, price, quantity, options) VALUES (?,?,?,?,?)', [$id, ...$i]);
db()->commit();
echo json_encode(['id' => $id, 'total' => $total]);
