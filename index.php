<?php
require '../includes/auth.php';
customer_only();
$title = 'My Dashboard | MATCHARAP';
require '../includes/header.php';
?>
<section class="customer-welcome">
    <div>
        <span class="dashboard-eyebrow">CUSTOMER DASHBOARD</span>
        <h1>Welcome back, <?= h(explode(' ', user()['full_name'])[0]) ?>!</h1>
        <p>Everything you ordered, freshly tracked in one place.</p>
    </div>
    <a class="btn dashboard-action" href="../index.html">Order from the menu <span>→</span></a>
    <span class="live dashboard-live" id="live-dot">● Live updates</span>
</section>
<div class="stats customer-stats" id="stats"></div>
<div class="section-heading">
    <div>
        <span class="dashboard-eyebrow">ORDER HISTORY</span>
        <h2>My orders</h2>
    </div>
</div>
<div id="orders"><div class="box">Loading…</div></div>
<div id="toasts"></div>
<script src="../js/customer-live.js"></script>
