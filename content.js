// content.js - LinkedIn Semantic Finder Content Script
// Injects search bar into LinkedIn profile pages, anchored to Activity section

let lastUrl = location.href;

// Function to check if we're on a profile page
function isProfilePage() {
  return location.href.includes('/in/') || location.href.includes('/company/');
}

// Function to find the Activity section by text content
function findActivitySection() {
  // Get all sections on the page
  const sections = Array.from(document.querySelectorAll('section'));
  
  // Find section containing "Activity" text in h2, h3, or span
  for (const section of sections) {
    const headings = section.querySelectorAll('h2, h3, span, div[class*="headline"]');
    for (const heading of headings) {
      const text = heading.textContent.trim();
      if (text === 'Activity' || text.includes('Activity')) {
        console.log('[LinkedIn Semantic Finder] Found Activity section');
        return section;
      }
    }
  }
  
  return null;
}

// Function to create and inject the search bar
function injectSearchBar(activitySection) {
  // Check if search bar already exists
  if (document.getElementById('semantic-search-container')) {
    return;
  }
  
  // Create the main container with LinkedIn's native card class
  const container = document.createElement('div');
  container.id = 'semantic-search-container';
  container.className = 'artdeco-card';
  
  // Create the inner search bar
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
  
  // Append search bar to container
  container.appendChild(searchBar);
  
  // Insert the container BEFORE the Activity section
  activitySection.parentElement.insertBefore(container, activitySection);
  
  console.log('[LinkedIn Semantic Finder] Search bar injected successfully');
}

// Main function to attempt injection
function tryInjectSearchBar() {
  // Only proceed if on a profile or company page
  if (!isProfilePage()) {
    return;
  }
  
  // Check if search bar already exists
  if (document.getElementById('semantic-search-container')) {
    return;
  }
  
  // Find the Activity section
  const activitySection = findActivitySection();
  
  if (activitySection) {
    injectSearchBar(activitySection);
  } else {
    console.log('[LinkedIn Semantic Finder] Activity section not found yet');
  }
}

// Observer to detect DOM changes (for SPA navigation and dynamic content)
const observer = new MutationObserver(() => {
  // Check if URL has changed (SPA navigation)
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    console.log('[LinkedIn Semantic Finder] URL changed to:', lastUrl);
    
    // Delay to let LinkedIn render the new page
    setTimeout(tryInjectSearchBar, 800);
  } else {
    // Even without URL change, try to inject if Activity section appears
    tryInjectSearchBar();
  }
});

// Start observing the document body for changes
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
  // Try multiple times with increasing delays to catch dynamic content
  setTimeout(tryInjectSearchBar, 500);
  setTimeout(tryInjectSearchBar, 1500);
  setTimeout(tryInjectSearchBar, 3000);
}

console.log('[LinkedIn Semantic Finder] Content script loaded');
