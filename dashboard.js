// ============================================================
//  dashboard.js — Dashboard Page Integration
// ============================================================

window.addEventListener('load', async () => {
    await loadDashboard();
});

async function loadDashboard() {
    try {
        // Load all dashboard data in parallel
        const [statsRes, activityRes, matchesRes, sessionsRes] = await Promise.all([
            DashboardAPI.getStats(),
            DashboardAPI.getActivity(),
            MatchAPI.getSuggestions(70),
            SessionAPI.getUpcoming()
        ]);

        // ── Stats Cards ──────────────────────────────────────
        if (statsRes?.ok) {
            const s = statsRes.data.data;
            setEl('stat-matches',   s.totalMatches   || 0);
            setEl('stat-sessions',  s.totalSessions  || 0);
            setEl('stat-rating',    s.avgRating       || '0.0');
            setEl('stat-skills',    s.skillsCount    || 0);
            setEl('stat-pending',   s.pendingRequests || 0);
        }

        // ── User Name in Greeting ────────────────────────────
        const user = Auth.getUser();
        if (user) {
            setEl('greeting-name', `Good morning, ${user.username || 'User'} 👋`);
            // Update sidebar avatar initials
            const initials = ((user.firstName || 'U')[0] + (user.lastName || 'S')[0]).toUpperCase();
            document.querySelectorAll('.um-avatar').forEach(el => el.textContent = initials);
        }

        // ── Activity Feed ────────────────────────────────────
        if (activityRes?.ok) {
            renderActivity(activityRes.data.data);
        }

        // ── Top Matches ──────────────────────────────────────
        if (matchesRes?.ok) {
            renderMatches(matchesRes.data.data);
        }

        // ── Upcoming Sessions ────────────────────────────────
        if (sessionsRes?.ok) {
            renderSessions(sessionsRes.data.data);
        }

    } catch (err) {
        console.error('Dashboard load error:', err);
        showToast('Dashboard load nahi ho paya', 'error');
    }
}

// ── Render Activity Feed ──────────────────────────────────────
function renderActivity(activities) {
    const container = document.querySelector('.activity-list');
    if (!container || !activities?.length) return;
    container.innerHTML = '';
    activities.slice(0, 6).forEach(a => {
        container.innerHTML += `
        <div class="activity-item">
          <div class="act-icon" style="background:#dcfce7;">${a.icon || '🔔'}</div>
          <div class="act-text">
            <div class="act-main">${a.description}</div>
            <div class="act-time">${formatTime(a.time)}</div>
          </div>
        </div>`;
    });
}

// ── Render Matches ────────────────────────────────────────────
function renderMatches(matches) {
    const container = document.querySelector('.match-list');
    if (!container || !matches?.length) return;
    container.innerHTML = '';
    const colors = ['#fee2e2','#dbeafe','#ede9fe','#dcfce7','#fef9c3'];
    const tcolors= ['#e94560','#1d4ed8','#7c3aed','#166534','#92400e'];
    matches.slice(0, 4).forEach((m, i) => {
        const name = m.firstName ? `${m.firstName} ${m.lastName}` : m.username || 'User';
        const init = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
        const ci = i % colors.length;
        container.innerHTML += `
        <div class="match-item">
          <div class="match-avatar" style="background:${colors[ci]};color:${tcolors[ci]};">${init}</div>
          <div class="match-details">
            <div class="match-name">${name}</div>
            <div class="match-tags">
              <span class="tag tag-teach">Teaches: ${m.teachSkill || 'Skill'}</span>
              <span class="tag tag-learn">Wants: ${m.learnSkill || 'Skill'}</span>
            </div>
          </div>
          <div class="match-right">
            <div class="compat-score">${m.avgRating ? m.avgRating+'★' : '—'}</div>
            <div class="match-actions">
              <button class="act-btn act-connect"
                onclick="sendMatchRequest(${m.userId})">Connect</button>
            </div>
          </div>
        </div>`;
    });
}

// ── Render Sessions ───────────────────────────────────────────
function renderSessions(sessions) {
    const container = document.querySelector('.sessions-list');
    if (!container || !sessions?.length) return;
    container.innerHTML = '';
    sessions.slice(0, 3).forEach(s => {
        const time = new Date(s.scheduledAt);
        const hr   = time.getHours();
        const ampm = hr >= 12 ? 'PM' : 'AM';
        const h    = (hr % 12) || 12;
        container.innerHTML += `
        <div class="session-item">
          <div class="session-time">${h}<br/>${ampm}</div>
          <div class="session-divider"></div>
          <div class="session-info">
            <div class="session-title">${s.teachSkill || '?'} ↔ ${s.learnSkill || '?'}</div>
            <div class="session-partner">with ${s.participantName || 'Partner'}</div>
          </div>
          <span class="session-type type-${s.sessionMode}">${s.sessionMode === 'video' ? '📹 Video' : '💬 Chat'}</span>
        </div>`;
    });
}

// ── Send Match Request ────────────────────────────────────────
async function sendMatchRequest(userId) {
    const result = await MatchAPI.sendRequest(userId, null, null, 'Hi! Would love to exchange skills with you!');
    if (result?.ok) {
        showToast('Match request sent! ✅');
    } else {
        showToast(result?.data?.message || 'Request send nahi hua', 'error');
    }
}

// ── Helper Functions ──────────────────────────────────────────
function setEl(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

function formatTime(timeStr) {
    if (!timeStr) return '';
    const d = new Date(timeStr);
    if (isNaN(d)) return timeStr;
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)   return 'just now';
    if (mins < 60)  return `${mins} min ago`;
    if (mins < 1440) return `${Math.floor(mins/60)} hours ago`;
    return `${Math.floor(mins/1440)} days ago`;
}
