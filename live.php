<?php
// Real-time feed for the customer dashboard: only this customer's own orders.
require '../includes/api.php';
$u = user();
if (($u['role'] ?? '') !== 'customer') fail('Please log in.', 401);
session_write_close();
$orders = query('SELECT id, total, status, payment, address, created FROM orders WHERE user_id = ? ORDER BY id DESC', [$u['id']])->fetchAll();
foreach ($orders as &$o) {
    $o['total'] = (float) $o['total'];
    $o['items'] = query('SELECT title, quantity, options FROM order_items WHERE order_id = ?', [$o['id']])->fetchAll();
}
echo json_encode(['orders' => $orders]);
