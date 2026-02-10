// content.js - LinkedIn Semantic Finder Content Script
// Injects search bar into LinkedIn profile pages

let lastUrl = location.href;

// Function to check if we're on a profile or company page
function isProfileOrCompanyPage() {
  return location.href.includes('/in/') || location.href.includes('/company/');
}

// Function to inject the search bar
function injectSearchBar(target) {
  // Create the search bar container
  const searchBar = document.createElement('div');
  searchBar.id = 'semantic-search-bar';
  
  searchBar.innerHTML = `
    <input 
      type="text" 
      id="semantic-search-input"
      placeholder="Describe the post you're looking for..."
      aria-label="Semantic search query"
    />
    <select id="semantic-search-range" aria-label="Post range">
      <option value="10">Last 10 Posts</option>
      <option value="30">Last 30 Posts</option>
    </select>
    <button id="semantic-find-btn">Find Post</button>
  `;
  
  // Prepend to target (appears above the feed)
  target.insertBefore(searchBar, target.firstChild);
  
  console.log('[LinkedIn Semantic Finder] Search bar injected');
}

// Function to find the target element and inject if appropriate
function tryInjectSearchBar() {
  // Check if we're on a profile or company page
  if (!isProfileOrCompanyPage()) {
    return;
  }
  
  // Check if search bar already exists
  if (document.getElementById('semantic-search-bar')) {
    return;
  }
  
  // Try to find the main content area - LinkedIn uses multiple selectors
  // We'll try multiple selectors as LinkedIn's DOM structure can vary
  const selectors = [
    '.scaffold-layout__main',
    '.core-rail',
    'main.scaffold-layout__main',
    '[data-view-name="profile-main"]',
    '.profile-main'
  ];
  
  let targetElement = null;
  
  for (const selector of selectors) {
    targetElement = document.querySelector(selector);
    if (targetElement) {
      console.log(`[LinkedIn Semantic Finder] Found target using selector: ${selector}`);
      break;
    }
  }
  
  // Inject if target found
  if (targetElement) {
    injectSearchBar(targetElement);
  } else {
    console.log('[LinkedIn Semantic Finder] Target element not found yet');
  }
}

// Observer to detect DOM changes (for SPA navigation)
const observer = new MutationObserver(() => {
  // Check if URL has changed (SPA navigation)
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    console.log('[LinkedIn Semantic Finder] URL changed to:', lastUrl);
    
    // Small delay to let LinkedIn render the new page
    setTimeout(tryInjectSearchBar, 500);
  }
});

// Start observing
observer.observe(document.body, {
  childList: true,
  subtree: true
});

// Initial injection attempt (for direct page loads)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(tryInjectSearchBar, 1000);
  });
} else {
  setTimeout(tryInjectSearchBar, 1000);
}

console.log('[LinkedIn Semantic Finder] Content script loaded');
