<?php
require 'includes/auth.php';
$u = user();
if (!$u) go('login.php');
$msg = ''; $errors = [];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['full_name'] ?? '');
    $current = $_POST['current_password'] ?? '';
    $new = $_POST['password'] ?? '';
    $confirm = $_POST['confirm_password'] ?? '';
    $hash = query('SELECT password FROM users WHERE id = ?', [$u['id']])->fetchColumn();
    if ($name === '' || mb_strlen($name) > 100) $errors[] = 'Enter your full name.';
    if (!password_verify($current, $hash)) $errors[] = 'Your current password is wrong.';
    if ($new !== '' && strlen($new) < 8) $errors[] = 'New password must be at least 8 characters.';
    if ($new !== $confirm) $errors[] = 'New passwords do not match.';
    if (!$errors) {
        query('UPDATE users SET full_name = ? WHERE id = ?', [$name, $u['id']]);
        if ($new !== '') query('UPDATE users SET password = ? WHERE id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['id']]);
        $_SESSION['user']['full_name'] = $name;
        $u = user();
        $msg = 'Account updated.';
    }
}
$base = ''; $title = 'My account | MATCHARAP';
require 'includes/header.php';
?>
<section class="account-page">
<h1>My account</h1>
<?php if ($msg): ?><p class="note"><?= h($msg) ?></p><?php endif ?>
<?php foreach ($errors as $e): ?><p class="error"><?= h($e) ?></p><?php endforeach ?>
<form class="box form account-form" method="post" id="account-form" novalidate><?= csrf() ?>
<label>Full name<input name="full_name" required maxlength="100" value="<?= h($u['full_name']) ?>"></label>
<label>Gmail address<input value="<?= h($u['email']) ?>" disabled></label>
<label>Current password<input type="password" name="current_password" required></label>
<label>New password <small>(leave blank to keep)</small><input type="password" name="password" id="password" minlength="8"></label>
<small class="field-error" id="password-error"></small>
<label>Confirm new password<input type="password" name="confirm_password" id="confirm_password"></label>
<small class="field-error" id="confirm-error"></small>
<button>Save changes</button></form>
</section>
<script src="js/forms.js"></script>
