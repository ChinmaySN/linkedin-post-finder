// LinkedIn Semantic Finder - Content Script
// Injects search bar on LinkedIn Activity pages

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
    // Try multiple selectors for LinkedIn's feed container
    const selectors = [
      '.scaffold-layout__main',
      '.core-rail',
      'main.scaffold-layout__main',
      '[data-view-name="profile-recent-activity"]'
    ];

    for (const selector of selectors) {
      const container = document.querySelector(selector);
      if (container) {
        return container;
      }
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
      <div class="search-bar-header">
        <h3>🔍 Semantic Post Search</h3>
      </div>
      <div class="search-bar-content">
        <input 
          type="text" 
          id="semantic-search-input" 
          placeholder="Search posts semantically..." 
          autocomplete="off"
        />
        <button id="semantic-search-btn">Find</button>
      </div>
      <div id="search-results-info" class="search-info"></div>
    `;

    // Add event listeners
    const input = container.querySelector('#semantic-search-input');
    const button = container.querySelector('#semantic-search-btn');
    const resultsInfo = container.querySelector('#search-results-info');

    function handleSearch() {
      const query = input.value.trim();
      if (query) {
        resultsInfo.textContent = `Searching for: "${query}"...`;
        resultsInfo.style.display = 'block';
        
        // TODO: Implement actual semantic search
        setTimeout(() => {
          resultsInfo.textContent = `Search functionality coming soon! Query: "${query}"`;
        }, 500);
      }
    }

    button.addEventListener('click', handleSearch);
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        handleSearch();
      }
    });

    return container;
  }

  /**
   * Inject the search bar
   */
  function injectSearchBar() {
    if (isInjected) return;

    const feedContainer = findFeedContainer();
    if (!feedContainer) {
      console.log('[LinkedIn Semantic Finder] Feed container not found yet');
      return;
    }

    // Check if already injected
    if (document.getElementById(SEARCH_BAR_ID)) {
      isInjected = true;
      return;
    }

    const searchBar = createSearchBar();
    feedContainer.prepend(searchBar);
    isInjected = true;

    console.log('[LinkedIn Semantic Finder] Search bar injected successfully');
  }

  /**
   * Remove the search bar
   */
  function removeSearchBar() {
    const searchBar = document.getElementById(SEARCH_BAR_ID);
    if (searchBar) {
      searchBar.remove();
      isInjected = false;
      console.log('[LinkedIn Semantic Finder] Search bar removed');
    }
  }

  /**
   * Handle page changes
   */
  function handlePageChange() {
    const newUrl = window.location.href;
    
    if (newUrl !== currentUrl) {
      currentUrl = newUrl;
      
      if (isActivityPage()) {
        // Wait a bit for LinkedIn's content to load
        setTimeout(() => {
          injectSearchBar();
        }, 1000);
      } else {
        removeSearchBar();
      }
    } else if (isActivityPage() && !isInjected) {
      // Try to inject if we're on activity page but haven't injected yet
      injectSearchBar();
    }
  }

  /**
   * Initialize
   */
  function init() {
    console.log('[LinkedIn Semantic Finder] Extension loaded');

    // Initial check
    if (isActivityPage()) {
      // Wait for DOM to be ready
      setTimeout(() => {
        injectSearchBar();
      }, 1000);
    }

    // Monitor URL changes (LinkedIn is a SPA)
    setInterval(handlePageChange, 1000);

    // Also use MutationObserver for faster detection
    const observer = new MutationObserver(() => {
      handlePageChange();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
