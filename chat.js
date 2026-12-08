// ============================================================
//  chat.js — Chat Page Integration
// ============================================================

let currentConvId = null;
let pollingInterval = null;

window.addEventListener('load', async () => {
    await loadConversations();
});

// ── Load All Conversations ────────────────────────────────────
async function loadConversations() {
    const result = await ChatAPI.getConversations();
    if (!result?.ok) { showToast('Conversations load nahi hue', 'error'); return; }

    const convs = result.data.data || [];
    const container = document.getElementById('conv-items');
    if (!container) return;
    container.innerHTML = '';

    if (!convs.length) {
        container.innerHTML = `<div style="padding:2rem;text-align:center;color:var(--muted);font-size:0.85rem;">
            Koi conversation nahi hai abhi.<br/>Kisi se match karo pehle!
        </div>`;
        return;
    }

    convs.forEach((c, i) => {
        const item = document.createElement('div');
        item.className = `conv-item ${i === 0 ? 'active' : ''}`;
        item.setAttribute('data-conv-id', c.convId);
        item.innerHTML = `
          <div class="conv-avatar" style="background:#fee2e2;color:#e94560;">
            ${getInitials(c.otherName)}
          </div>
          <div class="conv-info">
            <div class="conv-name">${c.otherName}</div>
            <div class="conv-preview">${c.lastMessage || 'Conversation start karo!'}</div>
          </div>
          <div class="conv-meta">
            <div class="conv-time">${formatTime(c.lastMsgAt)}</div>
            ${c.unreadCount > 0 ? `<div class="conv-unread">${c.unreadCount}</div>` : ''}
          </div>`;
        item.addEventListener('click', () => openConversation(c.convId, c.otherName, item));
        container.appendChild(item);

        // Auto-open first conversation
        if (i === 0) openConversation(c.convId, c.otherName, item);
    });
}

// ── Open Conversation ─────────────────────────────────────────
async function openConversation(convId, otherName, el) {
    // Update active state
    document.querySelectorAll('.conv-item').forEach(c => c.classList.remove('active'));
    el?.classList.add('active');

    // Remove unread badge
    el?.querySelector('.conv-unread')?.remove();

    currentConvId = convId;
    document.getElementById('chat-name').textContent   = otherName;
    document.getElementById('chat-status').textContent = 'Loading...';

    await loadMessages(convId);

    // Start polling for new messages
    if (pollingInterval) clearInterval(pollingInterval);
    pollingInterval = setInterval(() => loadMessages(convId), 5000);
}

// ── Load Messages ─────────────────────────────────────────────
async function loadMessages(convId) {
    const result = await ChatAPI.getMessages(convId);
    if (!result?.ok) return;

    const messages = result.data.data || [];
    const wrap = document.getElementById('messages-wrap');
    if (!wrap) return;

    const currentUser = Auth.getUser();
    const myId = currentUser?.userId;

    wrap.innerHTML = '';

    messages.forEach(msg => {
        const isMe = msg.senderId === myId;
        const row  = document.createElement('div');
        row.className = `msg-row ${isMe ? 'me' : ''}`;

        const init = getInitials(msg.senderName || 'U');
        const avatarStyle = isMe
            ? 'background:linear-gradient(135deg,#e94560,#f97316);color:#fff;'
            : 'background:#fee2e2;color:#e94560;';

        let bubbleContent = `
          <div class="bubble ${isMe ? 'me' : 'them'}">
            ${escapeHtml(msg.content)}
            <span class="bubble-time">${formatTime(msg.sentAt)}</span>
          </div>`;

        row.innerHTML = `
          <div class="msg-avatar" style="${avatarStyle}">${init}</div>
          ${bubbleContent}`;
        wrap.appendChild(row);
    });

    // Scroll to bottom
    wrap.scrollTop = wrap.scrollHeight;
    document.getElementById('chat-status').textContent = 'Online';
}

// ── Send Message ──────────────────────────────────────────────
async function sendMessage() {
    if (!currentConvId) { showToast('Pehle koi conversation select karo', 'error'); return; }

    const input = document.getElementById('msg-input');
    const text  = input?.value?.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';

    const result = await ChatAPI.sendMessage(currentConvId, text, 'text');
    if (result?.ok) {
        await loadMessages(currentConvId);
    } else {
        showToast('Message send nahi hua', 'error');
        input.value = text; // restore
    }
}

// ── Helper Functions ──────────────────────────────────────────
function getInitials(name) {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

function escapeHtml(text) {
    return text?.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') || '';
}

function formatTime(timeStr) {
    if (!timeStr) return '';
    const d = new Date(timeStr);
    if (isNaN(d)) return '';
    const diff = Date.now() - d.getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1)    return 'now';
    if (mins < 60)   return `${mins}m`;
    if (mins < 1440) return `${Math.floor(mins/60)}h`;
    return d.toLocaleDateString('en-IN', {day:'numeric', month:'short'});
}

// Enter key to send
document.getElementById('msg-input')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
});
