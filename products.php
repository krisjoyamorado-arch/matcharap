<?php
require '../includes/api.php';
session_write_close(); // the menu is public; don't hold the session lock while polling
$rows = query('SELECT id, title, category, price, rating, reviewsCount, image, description, ingredients, updated FROM products WHERE active = 1')->fetchAll();
usort($rows, fn($a, $b) => strnatcmp($a['id'], $b['id']));
foreach ($rows as &$r) {
    $r['price'] = (float) $r['price'];
    $r['rating'] = (float) $r['rating'];
    $r['image'] = 'images/' . rawurlencode($r['image']);
}
echo json_encode($rows);
