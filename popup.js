// LinkedIn Semantic Finder - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('apiKey');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load existing API key
  try {
    const result = await chrome.storage.local.get(['gemini_api_key']);
    if (result.gemini_api_key) {
      apiKeyInput.value = result.gemini_api_key;
      showStatus('API key loaded', 'success');
    }
  } catch (error) {
    console.error('Error loading API key:', error);
  }

  // Save API key
  saveBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('Please enter an API key', 'error');
      return;
    }

    if (!apiKey.startsWith('AIza')) {
      showStatus('Invalid API key format. Should start with "AIza"', 'error');
      return;
    }

    try {
      await chrome.storage.local.set({ gemini_api_key: apiKey });
      showStatus('API key saved successfully! ✓', 'success');
    } catch (error) {
      console.error('Error saving API key:', error);
      showStatus('Failed to save API key', 'error');
    }
  });

  // Handle Enter key
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      saveBtn.click();
    }
  });

  function showStatus(message, type) {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
    
    if (type === 'success') {
      setTimeout(() => {
        statusDiv.className = 'status';
      }, 3000);
    }
  }
});
