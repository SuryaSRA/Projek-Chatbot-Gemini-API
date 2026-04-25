// Konfigurasi Marked.js untuk menggunakan highlight.js
marked.setOptions({
  highlight: function(code, lang) {
    const language = hljs.getLanguage(lang) ? lang : 'plaintext';
    return hljs.highlight(code, { language }).value;
  },
  langPrefix: 'hljs language-'
});

// DOM Elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const typingIndicator = document.getElementById('typing-indicator');
const clearChatBtn = document.getElementById('clear-chat');

// Auto-resize textarea
input.addEventListener('input', function() {
  this.style.height = 'auto';
  this.style.height = (this.scrollHeight) + 'px';
  
  if (this.value === '') {
    this.style.height = '45px';
  }
});

// Handle Enter key for sending messages
input.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
});

// Form submission handler
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Get conversation history
  const conversation = JSON.parse(localStorage.getItem('conversation') || '[]');
  conversation.push({ role: 'user', text: userMessage });
  
  appendMessage('user', userMessage);
  
  // Reset input
  input.value = '';
  input.style.height = '45px';
  
  // Show typing indicator
  typingIndicator.style.display = 'block';
  chatBox.scrollTop = chatBox.scrollHeight;

  try {
    // Call backend API
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation })
    });
    
    const data = await response.json();
    typingIndicator.style.display = 'none';

    if (response.ok) {
      conversation.push({ role: 'bot', text: data.result });
      localStorage.setItem('conversation', JSON.stringify(conversation));
      appendMessage('bot', data.result);
    } else {
      appendMessage('bot', 'Error dari server: ' + (data.error || 'Unknown error'));
    }
    
  } catch (error) {
    typingIndicator.style.display = 'none';
    appendMessage('bot', '**Error Koneksi:** ' + error.message + '\n\n*Pastikan server backend Node.js Anda sudah berjalan.*');
  }
});

// Function to append messages to chat
function appendMessage(sender, text) {
  const wrapper = document.createElement('div');
  wrapper.classList.add('message-wrapper', sender);

  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  if (sender === 'bot') {
    // Render markdown for bot messages
    msg.innerHTML = marked.parse(text);
  } else {
    // Simple text for user messages
    msg.textContent = text;
    msg.innerHTML = msg.innerHTML.replace(/\n/g, '<br>');
  }

  wrapper.appendChild(msg);
  chatBox.appendChild(wrapper);
  
  // Smooth scroll to bottom
  chatBox.scrollTo({
    top: chatBox.scrollHeight,
    behavior: 'smooth'
  });
}

// Load conversation history on page load
window.addEventListener('load', () => {
  const conversation = JSON.parse(localStorage.getItem('conversation') || '[]');
  if (conversation.length > 0) {
    // Clear default message if there's history
    chatBox.innerHTML = ''; 
    conversation.forEach(({ role, text }) => {
      appendMessage(role, text);
    });
  }
});

// Clear chat history
clearChatBtn.addEventListener('click', () => {
  if (confirm('Apakah Anda yakin ingin menghapus semua history percakapan ini?')) {
    localStorage.removeItem('conversation');
    chatBox.innerHTML = `
      <div class="message-wrapper bot">
        <div class="message bot">History telah dihapus. Ada lagi yang ingin Anda tanyakan seputar infrastruktur?</div>
      </div>`;
  }
});