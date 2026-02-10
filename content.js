// LinkedIn Semantic Finder - Content Script
// Injects semantic search bar on LinkedIn Activity pages

(function() {
  'use strict';

  const SEARCH_BAR_ID = 'semantic-search-container';
  let currentUrl = window.location.href;
  let isInjected = false;

  /**
   * Check if we're on a LinkedIn Activity page
   */
  function isActivityPage() {
    return window.location.href.includes('/recent-activity/');
  }

  /**
   * Find the main feed container
   */
  function findFeedContainer() {
    // Try selectors in order (based on diagnostic results)
    const selectors = ['main', '.scaffold-layout__main', '.scaffold-layout'];
    
    for (const selector of selectors) {
      const container = document.querySelector(selector);
      if (container) return container;
    }
    
    return null;
  }

  /**
   * Create the search bar UI
   */
  function createSearchBar() {
    const container = document.createElement('div');
    container.id = SEARCH_BAR_ID;
    
    container.innerHTML = `
      <input 
        type="text" 
        id="semantic-search-input" 
        placeholder="Describe the post (e.g., 'Project launch in 2024')..."
        autocomplete="off"
      />
      <select id="semantic-search-depth">
        <option value="10">Last 10 Posts</option>
        <option value="30">Last 30 Posts</option>
      </select>
      <button id="semantic-search-btn">Find Post</button>
    `;

    // Add event listeners
    const input = container.querySelector('#semantic-search-input');
    const button = container.querySelector('#semantic-search-btn');
    const select = container.querySelector('#semantic-search-depth');

    function handleSearch() {
      const query = input.value.trim();
      const depth = select.value;
      
      if (query) {
        console.log(`[Semantic Search] Query: "${query}", Depth: ${depth} posts`);
        // TODO: Implement OpenAI semantic search
        alert(`Searching last ${depth} posts for: "${query}"\n\n(Search functionality coming soon)`);
      }
    }

    button.addEventListener('click', handleSearch);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleSearch();
    });

    return container;
  }

  /**
   * Inject the search bar
   */
  function injectSearchBar() {
    // Skip if already injected
    if (document.getElementById(SEARCH_BAR_ID)) {
      isInjected = true;
      return;
    }

    const feedContainer = findFeedContainer();
    if (!feedContainer) return;

    const searchBar = createSearchBar();
    feedContainer.prepend(searchBar);
    isInjected = true;
  }

  /**
   * Remove the search bar
   */
  function removeSearchBar() {
    const searchBar = document.getElementById(SEARCH_BAR_ID);
    if (searchBar) {
      searchBar.remove();
      isInjected = false;
    }
  }

  /**
   * Handle URL changes (SPA navigation)
   */
  function handleUrlChange() {
    const newUrl = window.location.href;
    
    if (newUrl !== currentUrl) {
      currentUrl = newUrl;
      
      if (isActivityPage()) {
        setTimeout(() => injectSearchBar(), 500);
      } else {
        removeSearchBar();
      }
    } else if (isActivityPage() && !isInjected) {
      injectSearchBar();
    }
  }

  /**
   * Initialize
   */
  function init() {
    if (isActivityPage()) {
      // Try multiple times to handle dynamic content loading
      setTimeout(() => injectSearchBar(), 500);
      setTimeout(() => injectSearchBar(), 1500);
      setTimeout(() => injectSearchBar(), 3000);
    }

    // Monitor URL changes
    setInterval(handleUrlChange, 1000);

    // Watch for DOM changes
    const observer = new MutationObserver(handleUrlChange);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // Start
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
