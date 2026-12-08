// ============================================================
//  match.js — Match & Search Page Integration
// ============================================================

let allMatches = [];

window.addEventListener('load', async () => {
    await loadMatches();
    await loadMySkills();
});

// ── Load AI Match Suggestions ─────────────────────────────────
async function loadMatches() {
    showLoading(true);
    try {
        const result = await MatchAPI.getSuggestions(50);
        if (result?.ok) {
            allMatches = result.data.data || [];
            renderMatchCards(allMatches);
            setEl('result-count', allMatches.length);
        } else {
            showToast('Matches load nahi hue', 'error');
        }
    } catch (err) {
        showToast('Backend se connect nahi ho paya', 'error');
    } finally {
        showLoading(false);
    }
}

// ── Render Match Cards ────────────────────────────────────────
function renderMatchCards(matches) {
    const grid = document.getElementById('grid-view');
    if (!grid) return;
    grid.innerHTML = '';

    if (!matches?.length) {
        grid.innerHTML = `<div class="empty-state">
            <div class="empty-icon">🔍</div>
            <div class="empty-title">No matches found</div>
            <div class="empty-sub">Apne skills update karo better matches ke liye</div>
        </div>`;
        return;
    }

    const colors = [
        {bg:'#fee2e2',c:'#e94560'},{bg:'#dbeafe',c:'#1d4ed8'},
        {bg:'#ede9fe',c:'#7c3aed'},{bg:'#dcfce7',c:'#166534'},
        {bg:'#fef9c3',c:'#92400e'},{bg:'#fff7ed',c:'#c2410c'}
    ];

    matches.forEach((m, i) => {
        const name  = `${m.firstName || ''} ${m.lastName || ''}`.trim() || m.username || 'User';
        const init  = name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
        const col   = colors[i % colors.length];
        const score = m.avgRating ? m.avgRating : '—';

        const card = document.createElement('div');
        card.className = 'match-card';
        card.setAttribute('data-userid', m.userId);
        card.setAttribute('data-name', name.toLowerCase());
        card.innerHTML = `
          <div class="match-card-top">
            <div class="mc-avatar" style="background:${col.bg};color:${col.c};">${init}</div>
            <div class="mc-info">
              <div class="mc-name">${name}</div>
              <div class="mc-location">📍 ${m.location || 'India'}</div>
              <div class="mc-stars">${score !== '—' ? '★'.repeat(Math.round(score)) + ' ' + score : 'No ratings yet'}</div>
            </div>
            <div class="mc-score-badge"><span class="score-dot"></span>${m.compatScore || '—'}%</div>
          </div>
          <div class="mc-body">
            <div class="mc-section-label">Match Score</div>
            <div class="compat-bar-row">
              <span class="compat-label">Compatibility</span>
              <div class="compat-track"><div class="compat-fill" style="width:${m.compatScore || 0}%"></div></div>
              <span class="compat-pct">${m.compatScore || 0}%</span>
            </div>
            <div class="mc-bio">${m.bio || 'No bio available'}</div>
          </div>
          <div class="mc-footer">
            <button class="mc-btn mc-btn-primary" onclick="sendRequest(${m.userId}, this)">Connect</button>
            <button class="mc-btn mc-btn-secondary" onclick="viewProfile(${m.userId})">View Profile</button>
          </div>`;
        grid.appendChild(card);
    });
}

// ── Send Match Request ────────────────────────────────────────
async function sendRequest(userId, btn) {
    if (btn) { btn.textContent = 'Sending...'; btn.disabled = true; }
    const result = await MatchAPI.sendRequest(userId, null, null, 'Hi! Would love to exchange skills!');
    if (result?.ok) {
        showToast('Connect request sent! ✅');
        if (btn) { btn.textContent = '✓ Sent'; btn.style.background = '#10b981'; }
    } else {
        showToast(result?.data?.message || 'Request send nahi hua', 'error');
        if (btn) { btn.textContent = 'Connect'; btn.disabled = false; }
    }
}

// ── Load My Skills in Filter Panel ───────────────────────────
async function loadMySkills() {
    const result = await UserAPI.getMySkills();
    if (!result?.ok) return;
    const skills = result.data.data || [];
    const teach  = skills.filter(s => s.skillType === 'teach');
    const learn  = skills.filter(s => s.skillType === 'learn');

    const tEl = document.querySelector('.teach-skills-list');
    const lEl = document.querySelector('.learn-skills-list');
    if (tEl) tEl.innerHTML = teach.map(s => `<span class="tag tag-teach">${s.skillName}</span>`).join('');
    if (lEl) lEl.innerHTML = learn.map(s => `<span class="tag tag-learn">${s.skillName}</span>`).join('');
}

// ── Search Filter ─────────────────────────────────────────────
function filterCards() {
    const query = document.getElementById('search-input')?.value?.toLowerCase() || '';
    const cards = document.querySelectorAll('.match-card');
    let visible = 0;
    cards.forEach(c => {
        const name = c.getAttribute('data-name') || '';
        const show = name.includes(query) || query === '';
        c.style.display = show ? '' : 'none';
        if (show) visible++;
    });
    setEl('result-count', visible);
}

// ── View Profile ──────────────────────────────────────────────
async function viewProfile(userId) {
    const result = await UserAPI.getUserById(userId);
    if (result?.ok) {
        const u = result.data.data;
        const name = `${u.firstName} ${u.lastName}`;
        document.getElementById('m-name').textContent  = name;
        document.getElementById('m-handle').textContent = `📍 ${u.location || 'India'} · ★ ${u.avgRating || '—'}`;
        document.getElementById('m-bio').textContent   = u.bio || 'No bio available';
        document.getElementById('m-score').textContent = u.avgRating ? u.avgRating + '★' : '—';
        document.getElementById('profileModal')?.classList.add('open');
    }
}

function showLoading(show) {
    const loader = document.getElementById('loading');
    if (loader) loader.style.display = show ? 'flex' : 'none';
}

function setEl(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
}
