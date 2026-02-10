// LinkedIn Semantic Finder - Popup Script

document.addEventListener('DOMContentLoaded', async () => {
  const geminiApiKeyInput = document.getElementById('gemini-api-key');
  const openaiApiKeyInput = document.getElementById('openai-api-key');
  const providerGeminiRadio = document.getElementById('provider-gemini');
  const providerOpenaiRadio = document.getElementById('provider-openai');
  const geminiSection = document.getElementById('gemini-section');
  const openaiSection = document.getElementById('openai-section');
  const saveBtn = document.getElementById('saveBtn');
  const statusDiv = document.getElementById('status');

  // Load existing settings
  try {
    const result = await chrome.storage.local.get(['geminiApiKey', 'openaiApiKey', 'aiProvider']);
    
    if (result.geminiApiKey) {
      geminiApiKeyInput.value = result.geminiApiKey;
    }
    
    if (result.openaiApiKey) {
      openaiApiKeyInput.value = result.openaiApiKey;
    }
    
    // Set selected provider (default to gemini)
    const provider = result.aiProvider || 'gemini';
    if (provider === 'openai') {
      providerOpenaiRadio.checked = true;
      geminiSection.style.display = 'none';
      openaiSection.style.display = 'block';
    } else {
      providerGeminiRadio.checked = true;
      geminiSection.style.display = 'block';
      openaiSection.style.display = 'none';
    }
    
    if (result.geminiApiKey || result.openaiApiKey) {
      showStatus('Settings loaded', 'success');
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }

  // Handle provider radio button changes
  function handleProviderChange() {
    if (providerGeminiRadio.checked) {
      geminiSection.style.display = 'block';
      openaiSection.style.display = 'none';
    } else {
      geminiSection.style.display = 'none';
      openaiSection.style.display = 'block';
    }
  }

  providerGeminiRadio.addEventListener('change', handleProviderChange);
  providerOpenaiRadio.addEventListener('change', handleProviderChange);

  // Save settings
  saveBtn.addEventListener('click', async () => {
    const provider = providerGeminiRadio.checked ? 'gemini' : 'openai';
    const geminiKey = geminiApiKeyInput.value.trim();
    const openaiKey = openaiApiKeyInput.value.trim();

    // Validate based on selected provider
    if (provider === 'gemini') {
      if (!geminiKey) {
        showStatus('Please enter a Gemini API key', 'error');
        return;
      }
      if (!geminiKey.startsWith('AIza')) {
        showStatus('Invalid Gemini key format. Should start with "AIza"', 'error');
        return;
      }
    } else {
      if (!openaiKey) {
        showStatus('Please enter an OpenAI API key', 'error');
        return;
      }
      if (!openaiKey.startsWith('sk-')) {
        showStatus('Invalid OpenAI key format. Should start with "sk-"', 'error');
        return;
      }
    }

    try {
      await chrome.storage.local.set({ 
        geminiApiKey: geminiKey,
        openaiApiKey: openaiKey,
        aiProvider: provider
      });
      showStatus(`✓ Settings saved! Using ${provider === 'gemini' ? 'Google Gemini' : 'OpenAI'}`, 'success');
    } catch (error) {
      console.error('Error saving settings:', error);
      showStatus('Failed to save settings', 'error');
    }
  });

  // Handle Enter key
  geminiApiKeyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveBtn.click();
  });
  
  openaiApiKeyInput.addEventListener('keypress', (e) => {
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
