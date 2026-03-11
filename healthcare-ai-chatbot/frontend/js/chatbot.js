/**
 * chatbot.js – MediAI Frontend Chatbot Logic
 * Handles sending messages to the backend API and displaying responses.
 */

// ── CONFIG ──
// Change this to your backend URL when deploying to a server.
// For local development: http://localhost:5000
const API_BASE = 'http://localhost:5000';

// ── STATE ──
let queryHistory = JSON.parse(localStorage.getItem('mediaiHistory') || '[]');
let isWaiting = false;

// ── DOM REFERENCES ──
const chatMessages = document.getElementById('chatMessages');
const userInput    = document.getElementById('userInput');
const sendBtn      = document.getElementById('sendBtn');
const historyList  = document.getElementById('historyList');

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  renderHistory();
});

// ── SEND MESSAGE ──
async function sendMessage() {
  const message = userInput.value.trim();
  if (!message || isWaiting) return;

  // Show user's message in chat
  appendMessage('user', message);
  userInput.value = '';
  autoResize(userInput);

  // Show typing indicator
  const typingId = showTyping();
  isWaiting = true;
  sendBtn.disabled = true;

  try {
    // Call the backend
    const response = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    removeTyping(typingId);
    appendMessage('bot', data.reply);

    // Save to history
    saveToHistory(message, data.reply);

  } catch (error) {
    removeTyping(typingId);
    // Friendly error message
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      appendMessage('bot',
        '⚠️ I cannot connect to the server right now.\n\n' +
        'Make sure the backend server is running:\n' +
        '1. Open a terminal in the project folder\n' +
        '2. Run: cd backend && node server.js\n\n' +
        'While offline, I can still help with general wellness tips! 🌿'
      );
    } else {
      appendMessage('bot', `Sorry, something went wrong: ${error.message}. Please try again.`);
    }
    console.error('Chat error:', error);
  } finally {
    isWaiting = false;
    sendBtn.disabled = false;
  }
}

// ── QUICK QUESTION ──
function askQuick(question) {
  userInput.value = question;
  sendMessage();
}

// ── APPEND MESSAGE ──
function appendMessage(role, text) {
  const wrapper = document.createElement('div');
  wrapper.className = `message ${role}`;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'bot' ? '🩺' : '👤';

  const bubble = document.createElement('div');
  bubble.className = 'message-bubble';
  // Convert newlines to <br> for display
  bubble.innerHTML = escapeHtml(text).replace(/\n/g, '<br>');

  const time = document.createElement('div');
  time.className = 'message-time';
  time.textContent = getTime();

  const inner = document.createElement('div');
  inner.appendChild(bubble);
  inner.appendChild(time);

  wrapper.appendChild(avatar);
  wrapper.appendChild(inner);
  chatMessages.appendChild(wrapper);

  // Scroll to bottom
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// ── TYPING INDICATOR ──
function showTyping() {
  const id = 'typing-' + Date.now();
  const wrapper = document.createElement('div');
  wrapper.className = 'message bot';
  wrapper.id = id;

  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = '🩺';

  const inner = document.createElement('div');
  const typing = document.createElement('div');
  typing.className = 'typing-indicator';
  typing.innerHTML = '<span></span><span></span><span></span>';
  inner.appendChild(typing);

  wrapper.appendChild(avatar);
  wrapper.appendChild(inner);
  chatMessages.appendChild(wrapper);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  return id;
}

function removeTyping(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

// ── HISTORY ──
function saveToHistory(question, answer) {
  const entry = {
    q: question,
    a: answer,
    time: new Date().toLocaleString()
  };
  queryHistory.unshift(entry); // newest first
  if (queryHistory.length > 20) queryHistory.pop(); // keep last 20
  localStorage.setItem('mediaiHistory', JSON.stringify(queryHistory));
  renderHistory();
}

function renderHistory() {
  if (!historyList) return;
  if (queryHistory.length === 0) {
    historyList.innerHTML = '<p style="color:var(--gray-400);font-size:.88rem;">Your conversation history will appear here.</p>';
    return;
  }
  historyList.innerHTML = '';
  queryHistory.slice(0, 8).forEach(entry => {
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <div class="q">❓ ${escapeHtml(entry.q)}</div>
      <div class="a">💬 ${escapeHtml(entry.a.substring(0, 100))}${entry.a.length > 100 ? '…' : ''}</div>
      <div class="time">🕐 ${entry.time}</div>
    `;
    item.addEventListener('click', () => {
      userInput.value = entry.q;
      userInput.focus();
    });
    historyList.appendChild(item);
  });
}

function clearHistory() {
  if (confirm('Clear all query history?')) {
    queryHistory = [];
    localStorage.removeItem('mediaiHistory');
    renderHistory();
  }
}

// ── HELPERS ──
function getTime() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function handleKey(event) {
  // Send on Enter, new line on Shift+Enter
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    sendMessage();
  }
}

function autoResize(textarea) {
  textarea.style.height = 'auto';
  textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
}
