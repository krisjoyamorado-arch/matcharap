<?php
require 'includes/auth.php';
if (user()) go(home_for(user()));
$errors = [];
$name = trim($_POST['full_name'] ?? '');
$email = strtolower(trim($_POST['email'] ?? ''));
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $pass = $_POST['password'] ?? '';
    $confirm = $_POST['confirm_password'] ?? '';
    // The same checks run in the browser (js/forms.js), but the server never trusts the browser.
    if ($name === '' || mb_strlen($name) > 100) $errors[] = 'Enter your full name.';
    if (!is_gmail($email)) $errors[] = 'Only @gmail.com email addresses are allowed.';
    if (strlen($pass) < 8) $errors[] = 'Password must be at least 8 characters.';
    if ($pass !== $confirm) $errors[] = 'Passwords do not match.';
    if (!$errors && query('SELECT 1 FROM users WHERE email = ?', [$email])->fetch()) $errors[] = 'That Gmail address already has an account.';
    if (!$errors) {
        // New sign-ups are always customers. Admins can only be made from the admin side.
        query("INSERT INTO users (full_name, email, password, role) VALUES (?,?,?,'customer')", [$name, $email, password_hash($pass, PASSWORD_DEFAULT)]);
        go('login.php?registered=1');
    }
}
$base = ''; $title = 'Create account | MATCHARAP';
require 'includes/header.php';
?>
<div class="auth-shell register-shell">
    <aside class="auth-story">
        <a class="auth-brand" href="index.html"><span class="brand-mark">M</span><span>MATCHARAP</span></a>
        <div class="auth-story-copy">
            <span class="eyebrow">JOIN THE COMMUNITY</span>
            <h2>Made fresh. Made for you.</h2>
            <p>Create an account and start discovering handcrafted matcha and coffee favorites.</p>
        </div>
        <div class="auth-badge"><span>✦</span> Fresh batches · Fast delivery</div>
    </aside>
    <section class="box form auth-card">
        <a class="back-link" href="index.html">← Back to shop</a>
        <div class="auth-heading">
            <span class="eyebrow">CREATE ACCOUNT</span>
            <h1>Join MATCHARAP</h1>
            <p>It only takes a minute.</p>
        </div>
        <?php foreach ($errors as $e): ?><p class="error"><?= h($e) ?></p><?php endforeach ?>
        <form method="post" id="register-form" novalidate><?= csrf() ?>
            <label>Full name<input name="full_name" required maxlength="100" placeholder="Your full name" value="<?= h($name) ?>"></label>
            <label>Gmail address<input type="email" name="email" id="email" required placeholder="yourname@gmail.com" value="<?= h($email) ?>"></label>
            <small class="field-error" id="email-error"></small>
            <label>Password<input type="password" name="password" id="password" required minlength="8" placeholder="At least 8 characters"></label>
            <small class="field-error" id="password-error"></small>
            <label>Confirm password<input type="password" name="confirm_password" id="confirm_password" required placeholder="Repeat your password"></label>
            <small class="field-error" id="confirm-error"></small>
            <button class="auth-button" id="register-btn">Create account <span>→</span></button>
        </form>
        <p class="auth-switch">Already have an account? <a href="login.php">Log in</a></p>
    </section>
</div>
<script src="js/forms.js"></script>
