<?php
require '../includes/auth.php';
admin_only();
$id = $_GET['id'] ?? '';
$p = query('SELECT * FROM products WHERE id=?', [$id])->fetch() ?: null;
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $title = trim($_POST['title'] ?? '');
    $price = (float) ($_POST['price'] ?? 0);
    $category = $_POST['category'] ?? '';
    $image = $p['image'] ?? '';
    if ($title === '' || $price <= 0 || !in_array($category, CATEGORIES)) $error = 'Enter a name, a category and a price above 0.';
    $file = $_FILES['image'] ?? null;
    if (!$error && $file && $file['error'] !== UPLOAD_ERR_NO_FILE) {
        $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp'];
        $info = $file['error'] === UPLOAD_ERR_OK && $file['size'] <= 2 * 1024 * 1024 ? getimagesize($file['tmp_name']) : false;
        $name = $info && isset($types[$info[2]]) ? bin2hex(random_bytes(8)) . '.' . $types[$info[2]] : '';
        if ($name && move_uploaded_file($file['tmp_name'], __DIR__ . "/../images/$name")) $image = $name;
        else $error = 'Photo must be a JPG, PNG or WEBP under 2 MB.';
    }
    if (!$error && $image === '') $error = 'Add a photo for the new product.';
    if (!$error) {
        $values = [$title, $category, $price, $image, $_POST['description'] ?? '', $_POST['ingredients'] ?? '', isset($_POST['active']) ? 1 : 0];
        query($p ? 'UPDATE products SET title=?,category=?,price=?,image=?,description=?,ingredients=?,active=? WHERE id=?'
                 : 'INSERT INTO products (title,category,price,image,description,ingredients,active,id) VALUES (?,?,?,?,?,?,?,?)',
              [...$values, $p ? $p['id'] : 'p' . bin2hex(random_bytes(4))]);
        go('products.php');
    }
}
$title = ($p ? 'Edit' : 'Add') . ' product | MATCHARAP Admin';
require '../includes/header.php';
?>
<h1><?= $p ? 'Edit product' : 'Add product' ?></h1><?php if ($error): ?><p class="error"><?= h($error) ?></p><?php endif ?>
<form class="box form" method="post" enctype="multipart/form-data"><?= csrf() ?>
<label>Name<input name="title" required value="<?= h($p['title'] ?? '') ?>"></label>
<label>Category<select name="category"><?php foreach (CATEGORIES as $c): ?><option <?= ($p['category'] ?? '') === $c ? 'selected' : '' ?>><?= h($c) ?></option><?php endforeach ?></select></label>
<label>Price (₱)<input type="number" step="0.01" min="1" name="price" required value="<?= h($p['price'] ?? '') ?>"></label>
<label>Photo<input type="file" name="image" accept=".jpg,.jpeg,.png,.webp"></label>
<label>Description<textarea name="description"><?= h($p['description'] ?? '') ?></textarea></label>
<label>Ingredients<textarea name="ingredients"><?= h($p['ingredients'] ?? '') ?></textarea></label>
<label><input type="checkbox" name="active" <?= !$p || $p['active'] ? 'checked' : '' ?>> Show on menu</label><button>Save product</button>
<a href="products.php">Cancel</a></form>
