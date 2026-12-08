// ============================================================
//  profile.js — Profile Page Integration
// ============================================================

window.addEventListener('load', async () => {
    await loadProfile();
    await loadSkills();
    await loadRatings();
    await loadSessions();
    await loadAvailability();
});

// ── Load Profile ──────────────────────────────────────────────
async function loadProfile() {
    const result = await UserAPI.getMyProfile();
    if (!result?.ok) { showToast('Profile load nahi hua', 'error'); return; }

    const u = result.data.data;

    // Update profile header
    setEl('profile-name-text', `${u.firstName} ${u.lastName}`);
    setEl('profile-handle',    `@${u.username} · ${u.location || 'India'}`);
    setEl('profile-bio-text',  u.bio || 'No bio added yet');
    setEl('profile-college',   u.college || '');
    setEl('profile-github',    u.githubUrl || '');

    // Stats
    setEl('pss-matches',  u.totalSessions || 0);
    setEl('pss-sessions', u.totalSessions || 0);
    setEl('pss-rating',   u.avgRating ? u.avgRating + ' ★' : '—');

    // Avatar initials
    const init = ((u.firstName||'U')[0] + (u.lastName||'S')[0]).toUpperCase();
    document.querySelectorAll('.profile-avatar').forEach(el => el.textContent = init);
    document.querySelectorAll('.um-avatar').forEach(el => el.textContent = init);

    // Pre-fill edit modal
    setVal('edit-firstname', u.firstName);
    setVal('edit-lastname',  u.lastName);
    setVal('edit-email',     u.email);
    setVal('edit-bio',       u.bio);
    setVal('edit-location',  u.location);
    setVal('edit-college',   u.college);
    setVal('edit-github',    u.githubUrl);
}

// ── Save Profile ──────────────────────────────────────────────
async function saveProfile() {
    const updates = {
        firstName: getVal('edit-firstname'),
        lastName:  getVal('edit-lastname'),
        bio:       getVal('edit-bio'),
        location:  getVal('edit-location'),
        college:   getVal('edit-college'),
        githubUrl: getVal('edit-github')
    };
    const result = await UserAPI.updateProfile(updates);
    if (result?.ok) {
        showToast('Profile updated! ✅');
        closeModal();
        await loadProfile();
    } else {
        showToast(result?.data?.message || 'Update nahi hua', 'error');
    }
}

// ── Load Skills ───────────────────────────────────────────────
async function loadSkills() {
    const result = await UserAPI.getMySkills();
    if (!result?.ok) return;

    const skills = result.data.data || [];
    const teach  = skills.filter(s => s.skillType === 'teach');
    const learn  = skills.filter(s => s.skillType === 'learn');

    renderSkillPills('teach-pills', teach, 'sp-teach');
    renderSkillPills('learn-pills', learn, 'sp-learn');
}

function renderSkillPills(containerId, skills, cls) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    skills.forEach(s => {
        const pill = document.createElement('span');
        pill.className = `skill-pill ${cls}`;
        pill.innerHTML = `${s.skillName} <button class="sp-remove"
            onclick="removeSkillFromProfile(${s.skillId}, this)">x</button>`;
        container.appendChild(pill);
    });
}

// ── Remove Skill ──────────────────────────────────────────────
async function removeSkillFromProfile(skillId, btn) {
    const result = await UserAPI.removeSkill(skillId);
    if (result?.ok) {
        btn.closest('.skill-pill').remove();
        showToast('Skill removed');
    } else {
        showToast('Remove nahi hua', 'error');
    }
}

// ── Load Ratings ──────────────────────────────────────────────
async function loadRatings() {
    const user   = Auth.getUser();
    const result = await RatingAPI.getMyRatings();
    if (!result?.ok) return;

    const ratings = result.data.data || [];
    const container = document.querySelector('.review-list');
    if (!container) return;

    container.innerHTML = '';
    ratings.slice(0, 5).forEach(r => {
        container.innerHTML += `
        <div class="review-item">
          <div class="review-header">
            <div class="rev-avatar" style="background:#fee2e2;color:#e94560;">
              ${getInitials(r.raterName)}
            </div>
            <div><div class="rev-name">${r.raterName}</div>
            <div class="rev-date">${new Date(r.createdAt).toLocaleDateString('en-IN')}</div></div>
            <div class="rev-stars">${'★'.repeat(r.stars)}</div>
          </div>
          <div class="rev-text">${r.reviewText || 'No review text'}</div>
          ${r.skillName ? `<span class="rev-skill-tag">${r.skillName} session</span>` : ''}
        </div>`;
    });
}

// ── Load Sessions ─────────────────────────────────────────────
async function loadSessions() {
    const result = await SessionAPI.getMySessions();
    if (!result?.ok) return;

    const sessions  = result.data.data || [];
    const container = document.querySelector('.session-history');
    if (!container) return;

    container.innerHTML = '';
    sessions.forEach(s => {
        const date  = new Date(s.scheduledAt).toLocaleDateString('en-IN');
        const isDone = s.status === 'completed';
        container.innerHTML += `
        <div class="session-row">
          <div class="sess-avatar" style="background:#fee2e2;color:#e94560;">
            ${getInitials(s.participantName)}
          </div>
          <div class="sess-info">
            <div class="sess-name">${s.participantName}</div>
            <div class="sess-detail">${s.teachSkill||'?'} ↔ ${s.learnSkill||'?'} · ${s.durationMin} min · ${s.sessionMode}</div>
          </div>
          <div class="sess-right">
            <span class="sess-status ${isDone ? 's-done' : 's-upcoming'}">
              ${isDone ? '✅ Completed' : '📅 Upcoming'}
            </span>
            <div class="sess-date">${date}</div>
          </div>
        </div>`;
    });
}

// ── Load Availability ─────────────────────────────────────────
async function loadAvailability() {
    const result = await AvailabilityAPI.getMyAvailability();
    if (!result?.ok) return;

    const slots = result.data.data || [];
    // Mark slots as selected
    slots.forEach(slot => {
        const el = document.querySelector(`[data-day="${slot.day}"][data-slot="${slot.slot}"]`);
        if (el) el.classList.add('selected');
    });
}

// ── Save Availability ─────────────────────────────────────────
async function saveAvailability() {
    const selected = document.querySelectorAll('.day-slot.selected');
    const slots    = Array.from(selected).map(el => ({
        day:  el.getAttribute('data-day'),
        slot: el.getAttribute('data-slot')
    }));
    const result = await AvailabilityAPI.saveAvailability(slots);
    if (result?.ok) showToast('Availability saved! ✅');
    else showToast('Save nahi hua', 'error');
}

// ── Helpers ───────────────────────────────────────────────────
function getInitials(name) {
    if (!name) return 'U';
    return name.split(' ').map(n=>n[0]).join('').toUpperCase().slice(0,2);
}
function setEl(id, val) { const e = document.getElementById(id); if(e) e.textContent = val; }
function setVal(id, val) { const e = document.getElementById(id); if(e) e.value = val || ''; }
function getVal(id) { return document.getElementById(id)?.value?.trim() || ''; }
