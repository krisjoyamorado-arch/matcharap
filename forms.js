// Live checks for the login, register and account forms. The server repeats every check.
(function () {
    const GMAIL = /^[a-z0-9._%+-]+@gmail\.com$/i;
    const $ = id => document.getElementById(id);
    const email = $('email'), pass = $('password'), confirm = $('confirm_password'), role = $('role');

    function show(id, msg) { const el = $(id); if (el) el.textContent = msg; return !msg; }

    function checkEmail() {
        if (!email) return true;
        const v = email.value.trim();
        return show('email-error', v && !GMAIL.test(v) ? 'Only @gmail.com email addresses are allowed.' : '');
    }
    function checkPassword() {
        if (!pass) return true;
        const optional = !pass.required;
        const ok = (optional && pass.value === '') || pass.value.length >= 8;
        return show('password-error', pass.value && !ok ? 'Password must be at least 8 characters.' : '');
    }
    function checkConfirm() {
        if (!confirm) return true;
        const ok = confirm.value === pass.value;
        return show('confirm-error', confirm.value && !ok ? 'Passwords do not match.' : (ok && confirm.value ? '' : ''));
    }
    function checkRole() {
        if (!role) return true;
        return show('role-error', role.value ? '' : 'Choose Customer or Admin.');
    }

    email && email.addEventListener('input', checkEmail);
    pass && pass.addEventListener('input', () => { checkPassword(); checkConfirm(); });
    confirm && confirm.addEventListener('input', checkConfirm);
    role && role.addEventListener('change', checkRole);

    document.querySelectorAll('form[novalidate]').forEach(form => form.addEventListener('submit', e => {
        let ok = checkEmail() & checkPassword() & checkRole();
        if (confirm && confirm.value !== pass.value) { show('confirm-error', 'Passwords do not match.'); ok = false; }
        if (email && !email.value.trim()) { show('email-error', 'Enter your Gmail address.'); ok = false; }
        if (pass && pass.required && !pass.value) { show('password-error', 'Enter a password.'); ok = false; }
        if (!ok) e.preventDefault();
    }));
})();
