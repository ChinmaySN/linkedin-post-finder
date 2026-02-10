// LinkedIn Semantic Finder - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const apiKeyInput = document.getElementById('github-api-key');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load existing API key
  try {
    const result = await chrome.storage.local.get(['githubApiKey']);
    if (result.githubApiKey) {
      apiKeyInput.value = result.githubApiKey;
      showStatus('API token loaded', 'success');
    }
  } catch (error) {
    console.error('Error loading API token:', error);
  }

  // Save API key
  saveBtn.addEventListener('click', async () => {
    const apiKey = apiKeyInput.value.trim();

    if (!apiKey) {
      showStatus('Please enter a GitHub token', 'error');
      return;
    }

    if (!apiKey.startsWith('github_pat_')) {
      showStatus('Invalid GitHub token format. Should start with "github_pat_"', 'error');
      return;
    }

    try {
      await chrome.storage.local.set({ githubApiKey: apiKey });
      showStatus('✓ Token saved! Using GitHub Models (Free AI)', 'success');
    } catch (error) {
      console.error('Error saving token:', error);
      showStatus('Failed to save token', 'error');
    }
  });

  // Handle Enter key
  apiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveBtn.click();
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
