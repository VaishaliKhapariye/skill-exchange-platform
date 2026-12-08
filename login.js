// ============================================================
//  login.js — Login & Register Page Integration
// ============================================================

// ── Check Backend Connection on Page Load ────────────────────
window.addEventListener('load', async () => {
    const indicator = document.getElementById('backend-status');
    try {
        const res = await fetch('http://localhost:8080/api/skills');
        if (res.ok && indicator) {
            indicator.innerHTML = '🟢 Backend Connected';
            indicator.style.color = '#10b981';
        }
    } catch {
        if (indicator) {
            indicator.innerHTML = '🔴 Backend Not Running';
            indicator.style.color = '#ef4444';
        }
    }
});

// ── LOGIN Handler ─────────────────────────────────────────────
async function handleLogin() {
    const email    = document.getElementById('l-email')?.value?.trim();
    const password = document.getElementById('l-pass')?.value;
    const btn      = document.querySelector('#panel-login .btn-submit');

    // Validation
    if (!email || !password) {
        showToast('Please fill in all fields', 'error'); return;
    }
    if (!email.includes('@')) {
        showToast('Please enter a valid email', 'error'); return;
    }

    // Loading state
    if (btn) { btn.innerHTML = '<span class="spinner"></span> Logging in...'; btn.disabled = true; }

    try {
        const result = await AuthAPI.login(email, password);

        if (result?.ok && result.data?.success) {
            // Save token and user
            Auth.saveToken(result.data.data.token);
            Auth.saveUser(result.data.data);
            showToast('Login successful! Redirecting...');
            setTimeout(() => window.location.href = 'dashboard.html', 1200);
        } else {
            const msg = result?.data?.message || 'Invalid email or password';
            showToast(msg, 'error');
            if (btn) { btn.innerHTML = 'Login to SkillSwap →'; btn.disabled = false; }
        }
    } catch (err) {
        showToast('Something went wrong. Try again.', 'error');
        if (btn) { btn.innerHTML = 'Login to SkillSwap →'; btn.disabled = false; }
    }
}

// ── REGISTER Handler ──────────────────────────────────────────
async function handleRegister() {
    const firstName = document.getElementById('r-fname')?.value?.trim();
    const lastName  = document.getElementById('r-lname')?.value?.trim();
    const email     = document.getElementById('r-email')?.value?.trim();
    const password  = document.getElementById('r-pass')?.value;
    const agree     = document.getElementById('agree')?.checked;
    const btn       = document.querySelector('#panel-register .btn-submit');

    // Teach/Learn skills from tags
    const teachTags = Array.from(document.querySelectorAll('#teach-wrap .stag'))
        .map(t => t.textContent.replace('×','').trim());
    const learnTags = Array.from(document.querySelectorAll('#learn-wrap .stag'))
        .map(t => t.textContent.replace('×','').trim());

    // Validation
    if (!firstName || !email || !password) {
        showToast('Please fill in all required fields', 'error'); return;
    }
    if (!email.includes('@')) {
        showToast('Please enter a valid email', 'error'); return;
    }
    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error'); return;
    }
    if (!agree) {
        showToast('Please agree to the Terms of Use', 'error'); return;
    }

    if (btn) { btn.innerHTML = '<span class="spinner"></span> Creating account...'; btn.disabled = true; }

    try {
        const result = await AuthAPI.register(
            firstName, lastName || '',
            email.split('@')[0], // auto username from email
            email, password, '', ''
        );

        if (result?.ok && result.data?.success) {
            Auth.saveToken(result.data.data.token);
            Auth.saveUser(result.data.data);
            showToast('Account created! Welcome to SkillSwap 🎉');
            setTimeout(() => window.location.href = 'dashboard.html', 1500);
        } else {
            const msg = result?.data?.message || 'Registration failed. Try again.';
            showToast(msg, 'error');
            if (btn) { btn.innerHTML = 'Create Free Account →'; btn.disabled = false; }
        }
    } catch (err) {
        showToast('Something went wrong. Try again.', 'error');
        if (btn) { btn.innerHTML = 'Create Free Account →'; btn.disabled = false; }
    }
}
