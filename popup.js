// popup.js - Handle API key storage in Chrome extension

const apiKeyInput = document.getElementById('apiKey');
const saveBtn = document.getElementById('saveBtn');
const statusMessage = document.getElementById('statusMessage');

// Load existing API key on popup open
document.addEventListener('DOMContentLoaded', () => {
  chrome.storage.local.get(['openaiApiKey'], (result) => {
    if (result.openaiApiKey) {
      apiKeyInput.value = result.openaiApiKey;
    }
  });
});

// Save API key when button is clicked
saveBtn.addEventListener('click', () => {
  const apiKey = apiKeyInput.value.trim();
  
  if (!apiKey) {
    alert('Please enter an API key');
    return;
  }
  
  // Save to chrome.storage.local
  chrome.storage.local.set({ openaiApiKey: apiKey }, () => {
    // Show success message
    statusMessage.classList.remove('hidden');
    
    // Hide message after 2 seconds
    setTimeout(() => {
      statusMessage.classList.add('hidden');
    }, 2000);
  });
});

// Allow Enter key to save
apiKeyInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    saveBtn.click();
  }
});
