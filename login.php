<?php
require 'includes/auth.php';
if (user()) go(home_for(user()));
$error = '';
$email = strtolower(trim($_POST['email'] ?? ''));
$role = $_POST['role'] ?? '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!in_array($role, ['customer', 'admin'], true)) {
        $error = 'Choose whether you are signing in as a customer or admin.';
    } elseif (!is_gmail($email)) {
        $error = 'Only @gmail.com email addresses are allowed.';
    } else {
        $row = query('SELECT id, full_name, email, password, role FROM users WHERE email = ?', [$email])->fetch();
        if ($row && $row['role'] === $role && password_verify($_POST['password'] ?? '', $row['password'])) {
            session_regenerate_id(true);
            unset($row['password']);
            $_SESSION['user'] = $row;
            go(home_for($row)); // admin -> admin dashboard, customer -> customer dashboard
        }
        $error = 'Email, password, or selected role is incorrect.';
    }
}
$base = ''; $title = 'Log in | MATCHARAP';
require 'includes/header.php';
?>
<div class="login-shell">
    <section class="box form auth-card login-card">
        <a class="login-close" href="index.html" aria-label="Back to shop">×</a>
        <a class="login-brand" href="index.html" aria-label="MATCHARAP home">M</a>
        <div class="auth-heading">
            <span class="eyebrow">WELCOME BACK</span>
            <h1>Sign in to your<br><span>MATCHARAP account.</span></h1>
        </div>
        <?php if (isset($_GET['registered'])): ?><p class="note">Account created! You can log in now.</p><?php endif ?>
        <?php if ($error): ?><p class="error"><?= h($error) ?></p><?php endif ?>
        <form method="post" id="login-form" novalidate><?= csrf() ?>
            <label>Sign in as
                <select name="role" id="role" required>
                    <option value="" disabled <?= $role === '' ? 'selected' : '' ?>>Choose your role</option>
                    <option value="customer" <?= $role === 'customer' ? 'selected' : '' ?>>Customer</option>
                    <option value="admin" <?= $role === 'admin' ? 'selected' : '' ?>>Admin</option>
                </select>
            </label>
            <small class="field-error" id="role-error"></small>
            <label>Gmail address
                <input type="email" name="email" id="email" required placeholder="yourname@gmail.com" value="<?= h($email) ?>">
            </label>
            <small class="field-error" id="email-error"></small>
            <label>Password
                <input type="password" name="password" id="password" required placeholder="Enter your password">
            </label>
            <button class="auth-button">Log in <span>→</span></button>
        </form>
        <p class="auth-switch">New to MATCHARAP? <a href="register.php">Create an account</a></p>
        <a class="login-back-shop" href="index.html">← Back to shop</a>
    </section>
</div>
<script src="js/forms.js"></script>
