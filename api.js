// ============================================================
//  SkillSwap Platform — Central API Configuration
//  File: js/api.js
//  Purpose: All frontend-to-backend API calls from here
// ============================================================

// ── Base URL ─────────────────────────────────────────────────
const API_BASE = 'http://localhost:8080/api';

// ── Token Management ─────────────────────────────────────────
const Auth = {
    // Save token after login
    saveToken: (token) => localStorage.setItem('skillswap_token', token),

    // Get saved token
    getToken: () => localStorage.getItem('skillswap_token'),

    // Save user info
    saveUser: (user) => localStorage.setItem('skillswap_user', JSON.stringify(user)),

    // Get saved user
    getUser: () => {
        const u = localStorage.getItem('skillswap_user');
        return u ? JSON.parse(u) : null;
    },

    // Check if logged in
    isLoggedIn: () => !!localStorage.getItem('skillswap_token'),

    // Logout
    logout: () => {
        localStorage.removeItem('skillswap_token');
        localStorage.removeItem('skillswap_user');
        window.location.href = 'login.html';
    }
};

// ── HTTP Helper ───────────────────────────────────────────────
async function apiCall(endpoint, method = 'GET', body = null, requireAuth = true) {
    const headers = { 'Content-Type': 'application/json' };

    // Add JWT token if required
    if (requireAuth) {
        const token = Auth.getToken();
        if (!token) {
            window.location.href = 'login.html';
            return;
        }
        headers['Authorization'] = `Bearer ${token}`;
    }

    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);

    try {
        const response = await fetch(`${API_BASE}${endpoint}`, options);
        const data = await response.json();

        if (response.status === 401) {
            // Token expired
            Auth.logout();
            return;
        }

        return { ok: response.ok, status: response.status, data };
    } catch (error) {
        console.error('API Error:', error);
        showToast('Server se connect nahi ho pa raha. Backend chal raha hai?', 'error');
        return { ok: false, error: error.message };
    }
}

// ── Toast Notification ────────────────────────────────────────
function showToast(message, type = 'success') {
    // Remove existing toast
    const existing = document.getElementById('api-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'api-toast';
    toast.style.cssText = `
        position: fixed; bottom: 1.5rem; right: 1.5rem;
        background: ${type === 'error' ? '#ef4444' : '#1a1a2e'};
        color: #fff; padding: 0.75rem 1.25rem;
        border-radius: 12px; font-size: 0.875rem;
        font-family: 'DM Sans', sans-serif;
        z-index: 9999; box-shadow: 0 8px 30px rgba(0,0,0,0.2);
        animation: slideUp 0.3s ease;
        max-width: 350px;
    `;
    toast.textContent = message;

    const style = document.createElement('style');
    style.textContent = `@keyframes slideUp {
        from { transform: translateY(80px); opacity: 0; }
        to   { transform: translateY(0);    opacity: 1; }
    }`;
    document.head.appendChild(style);
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

// ============================================================
//  AUTH APIs
// ============================================================
const AuthAPI = {

    // POST /api/auth/register
    register: async (firstName, lastName, username, email, password, location, college) => {
        return await apiCall('/auth/register', 'POST', {
            firstName, lastName, username, email, password, location, college
        }, false);
    },

    // POST /api/auth/login
    login: async (email, password) => {
        return await apiCall('/auth/login', 'POST', { email, password }, false);
    }
};

// ============================================================
//  USER APIs
// ============================================================
const UserAPI = {

    // GET /api/users/me
    getMyProfile: async () => await apiCall('/users/me'),

    // PUT /api/users/me
    updateProfile: async (updates) => await apiCall('/users/me', 'PUT', updates),

    // GET /api/users/{id}
    getUserById: async (id) => await apiCall(`/users/${id}`),

    // GET /api/users/me/skills
    getMySkills: async () => await apiCall('/users/me/skills'),

    // POST /api/users/me/skills
    addSkill: async (skillId, skillType, proficiency) =>
        await apiCall('/users/me/skills', 'POST', { skillId, skillType, proficiency }),

    // DELETE /api/users/me/skills/{skillId}
    removeSkill: async (skillId) => await apiCall(`/users/me/skills/${skillId}`, 'DELETE')
};

// ============================================================
//  SKILL APIs
// ============================================================
const SkillAPI = {

    // GET /api/skills
    getAllSkills: async () => await apiCall('/skills', 'GET', null, false),

    // GET /api/skills/search?q=python
    searchSkills: async (q) => await apiCall(`/skills/search?q=${q}`, 'GET', null, false),

    // GET /api/categories
    getCategories: async () => await apiCall('/categories', 'GET', null, false)
};

// ============================================================
//  MATCH APIs
// ============================================================
const MatchAPI = {

    // POST /api/matches
    sendRequest: async (receiverId, teachSkillId, learnSkillId, message) =>
        await apiCall('/matches', 'POST', { receiverId, teachSkillId, learnSkillId, message }),

    // GET /api/matches/sent
    getSentRequests: async () => await apiCall('/matches/sent'),

    // GET /api/matches/received
    getReceivedRequests: async () => await apiCall('/matches/received'),

    // GET /api/matches/accepted
    getAcceptedMatches: async () => await apiCall('/matches/accepted'),

    // PUT /api/matches/{id}/respond
    respondToRequest: async (matchId, action) =>
        await apiCall(`/matches/${matchId}/respond`, 'PUT', { action }),

    // GET /api/matches/suggestions
    getSuggestions: async (minScore = 50) =>
        await apiCall(`/matches/suggestions?minScore=${minScore}`),

    // GET /api/matches/score/{userId}
    getCompatScore: async (userId) => await apiCall(`/matches/score/${userId}`)
};

// ============================================================
//  SESSION APIs
// ============================================================
const SessionAPI = {

    // POST /api/sessions
    createSession: async (matchId, participantId, teachSkillId, learnSkillId,
                          sessionMode, meetingLink, scheduledAt, durationMin, notes) =>
        await apiCall('/sessions', 'POST', {
            matchId, participantId, teachSkillId, learnSkillId,
            sessionMode, meetingLink, scheduledAt, durationMin, notes
        }),

    // GET /api/sessions/my
    getMySessions: async () => await apiCall('/sessions/my'),

    // GET /api/sessions/upcoming
    getUpcoming: async () => await apiCall('/sessions/upcoming'),

    // PUT /api/sessions/{id}/status
    updateStatus: async (sessionId, status) =>
        await apiCall(`/sessions/${sessionId}/status`, 'PUT', { status }),

    // PUT /api/sessions/{id}/meeting-link
    updateMeetingLink: async (sessionId, meetingLink) =>
        await apiCall(`/sessions/${sessionId}/meeting-link`, 'PUT', { meetingLink })
};

// ============================================================
//  CHAT APIs
// ============================================================
const ChatAPI = {

    // GET /api/chat/conversations
    getConversations: async () => await apiCall('/chat/conversations'),

    // POST /api/chat/conversations/{matchId}
    createConversation: async (matchId) =>
        await apiCall(`/chat/conversations/${matchId}`, 'POST'),

    // GET /api/chat/conversations/{id}/messages
    getMessages: async (convId) => await apiCall(`/chat/conversations/${convId}/messages`),

    // POST /api/chat/messages
    sendMessage: async (convId, content, messageType = 'text') =>
        await apiCall('/chat/messages', 'POST', { convId, content, messageType }),

    // PUT /api/chat/conversations/{id}/read
    markAsRead: async (convId) =>
        await apiCall(`/chat/conversations/${convId}/read`, 'PUT'),

    // GET /api/chat/conversations/{id}/unread
    getUnreadCount: async (convId) =>
        await apiCall(`/chat/conversations/${convId}/unread`)
};

// ============================================================
//  RATING APIs
// ============================================================
const RatingAPI = {

    // POST /api/ratings
    submitRating: async (sessionId, ratedUserId, stars, reviewText, skillId) =>
        await apiCall('/ratings', 'POST', { sessionId, ratedUserId, stars, reviewText, skillId }),

    // GET /api/ratings/my
    getMyRatings: async () => await apiCall('/ratings/my'),

    // GET /api/ratings/user/{userId}/summary
    getRatingSummary: async (userId) => await apiCall(`/ratings/user/${userId}/summary`)
};

// ============================================================
//  DASHBOARD APIs
// ============================================================
const DashboardAPI = {

    // GET /api/dashboard/stats
    getStats: async () => await apiCall('/dashboard/stats'),

    // GET /api/dashboard/summary
    getSummary: async () => await apiCall('/dashboard/summary'),

    // GET /api/dashboard/activity
    getActivity: async () => await apiCall('/dashboard/activity')
};

// ============================================================
//  AVAILABILITY APIs
// ============================================================
const AvailabilityAPI = {

    // GET /api/availability/me
    getMyAvailability: async () => await apiCall('/availability/me'),

    // POST /api/availability/me
    saveAvailability: async (slots) => await apiCall('/availability/me', 'POST', slots),

    // GET /api/availability/{userId}
    getUserAvailability: async (userId) => await apiCall(`/availability/${userId}`)
};

// ============================================================
//  PAGE PROTECTION — Redirect if not logged in
// ============================================================
function requireLogin() {
    if (!Auth.isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

// Auto-check on protected pages
const publicPages = ['index.html', 'login.html', ''];
const currentPage = window.location.pathname.split('/').pop();
if (!publicPages.includes(currentPage)) {
    requireLogin();
}

console.log('✅ SkillSwap API.js loaded — Backend:', API_BASE);
