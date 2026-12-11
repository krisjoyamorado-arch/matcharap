// Customer real-time updates: checks for order status changes every 3 seconds.
(function () {
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const STEPS = ['New', 'Preparing', 'Out for delivery', 'Completed'];
    let known = null, lastJson = '';

    function toast(msg) {
        const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
        document.getElementById('toasts').appendChild(t); setTimeout(() => t.remove(), 4000);
    }

    function progress(status) {
        if (status === 'Cancelled') return '<div class="steps"><span class="cancel">Cancelled</span></div>';
        const at = STEPS.indexOf(status);
        return '<div class="steps">' + STEPS.map((s, i) => `<span class="${i <= at ? 'done' : ''}">${esc(s)}</span>`).join('') + '</div>';
    }

    function render(orders) {
        const active = orders.filter(o => !['Completed', 'Cancelled'].includes(o.status)).length;
        const spent = orders.filter(o => o.status === 'Completed').reduce((t, o) => t + o.total, 0);
        document.getElementById('stats').innerHTML =
            `<div class="box">Active orders<b>${active}</b></div><div class="box">All orders<b>${orders.length}</b></div><div class="box">Total spent<b>₱${spent.toFixed(2)}</b></div>`;
        document.getElementById('orders').innerHTML = orders.map(o => `
            <div class="box order"><div class="order-head"><b>Order #${o.id}</b><span class="badge s-${esc(o.status).replace(/\s/g, '-')}">${esc(o.status)}</span></div>
            <small>${esc(o.created)} · ${esc(o.payment)}</small>
            ${progress(o.status)}
            <p>${o.items.map(i => `${i.quantity}× ${esc(i.title)} <small>${esc(i.options)}</small>`).join('<br>')}</p>
            <b>Total: ₱${o.total.toFixed(2)}</b></div>`).join('')
            || '<div class="box">You have no orders yet. <a href="../index.html">Browse the menu</a></div>';
    }

    async function refresh() {
        try {
            const res = await fetch('live.php', { cache: 'no-store' });
            if (res.status === 401) return location.href = '../login.php';
            const text = await res.text();
            const { orders } = JSON.parse(text);
            if (known) orders.forEach(o => { if (known[o.id] && known[o.id] !== o.status) toast(`Order #${o.id} is now "${o.status}"`); });
            known = Object.fromEntries(orders.map(o => [o.id, o.status]));
            if (text !== lastJson) { lastJson = text; render(orders); }
            document.getElementById('live-dot').classList.remove('off');
        } catch { document.getElementById('live-dot').classList.add('off'); }
    }

    refresh();
    setInterval(refresh, 3000);
})();
