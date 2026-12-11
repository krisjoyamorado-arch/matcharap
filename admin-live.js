// Admin real-time updates: asks the server for fresh data every 3 seconds.
(function () {
    const csrf = document.querySelector('meta[name=csrf]').content;
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const filter = document.getElementById('status-filter');
    let latestId = null, busy = false, lastJson = '';

    function toast(msg) {
        const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
        document.getElementById('toasts').appendChild(t); setTimeout(() => t.remove(), 4000);
    }

    function render(data) {
        const stats = document.getElementById('stats');
        if (stats) stats.innerHTML = Object.entries(data.stats).map(([k, v]) => `<div class="box">${esc(k)}<b>${esc(v)}</b></div>`).join('');
        const rows = data.orders.map(o => `
            <tr class="${o.id > (window._seen ?? Infinity) ? 'fresh' : ''}"><td>#${o.id}<br><small>${esc(o.created)}</small>
            <td>${esc(o.name)}<br>${esc(o.phone)}<br><small>${esc(o.address)}<br>${esc(o.payment)}</small>
            <td>${o.items.map(i => `${i.quantity}× ${esc(i.title)} <small>${esc(i.options)}</small>`).join('<br>')}
            <td>₱${o.total.toFixed(2)}
            <td><select data-id="${o.id}" aria-label="Status">${data.statuses.map(s => `<option ${s === o.status ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></tr>`).join('');
        document.getElementById('orders').innerHTML = rows || '<tr><td colspan="5">No orders yet.</tr>';
    }

    async function refresh() {
        if (busy || document.activeElement?.tagName === 'SELECT') return; // don't redraw while choosing a status
        busy = true;
        try {
            const q = new URLSearchParams({ limit: window.LIVE_LIMIT || 8, status: filter?.value || '' });
            const res = await fetch('live.php?' + q, { cache: 'no-store' });
            if (res.status === 403) return location.href = '../login.php';
            const text = await res.text();
            const data = JSON.parse(text);
            if (latestId !== null && data.latestId > latestId) toast(`New order #${data.latestId} received!`);
            if (latestId === null) window._seen = data.latestId;
            latestId = data.latestId;
            if (text !== lastJson) { lastJson = text; render(data); }
            document.getElementById('live-dot').classList.remove('off');
        } catch { document.getElementById('live-dot').classList.add('off'); }
        finally { busy = false; }
    }

    document.getElementById('orders').addEventListener('change', async e => {
        const sel = e.target.closest('select[data-id]');
        if (!sel) return;
        sel.disabled = true;
        try {
            const res = await fetch('live.php', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf },
                body: JSON.stringify({ id: +sel.dataset.id, status: sel.value }) });
            if (!res.ok) throw 0;
            toast(`Order #${sel.dataset.id} is now "${sel.value}"`);
        } catch { toast('Could not update the status. Try again.'); }
        sel.disabled = false; sel.blur(); lastJson = ''; refresh();
    });
    filter?.addEventListener('change', () => { lastJson = ''; refresh(); });

    refresh();
    setInterval(refresh, 3000);
})();
