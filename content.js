// LinkedIn Semantic Finder - Content Script
// Injects semantic search bar on LinkedIn Activity pages

(function() {
  'use strict';

  const SEARCH_BAR_ID = 'semantic-search-container';
  let currentUrl = window.location.href;
  let isInjected = false;
  let isScanning = false;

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
   * Extract post data from LinkedIn feed
   */
  async function scrapeFeed(targetCount) {
    const scrapedPosts = new Map(); // Use Map to avoid duplicates by ID
    const maxScrolls = 20;
    let scrollCount = 0;

    console.log(`[Scraper] Starting scan for ${targetCount} posts...`);

    while (scrapedPosts.size < targetCount && scrollCount < maxScrolls) {
      // Find all post containers on the page
      const postSelectors = [
        '.feed-shared-update-v2',
        'div[data-urn^="urn:li:activity"]',
        '[data-id^="urn:li:activity"]'
      ];

      let postElements = [];
      for (const selector of postSelectors) {
        postElements = document.querySelectorAll(selector);
        if (postElements.length > 0) break;
      }

      console.log(`[Scraper] Found ${postElements.length} post elements on page`);

      // Extract data from each post
      postElements.forEach((post) => {
        // Extract ID from data-urn or data-id attribute
        const id = post.getAttribute('data-urn') || 
                   post.getAttribute('data-id') || 
                   `post-${Math.random().toString(36).substr(2, 9)}`;

        // Skip if already scraped
        if (scrapedPosts.has(id)) return;

        // Extract text content
        const textSelectors = [
          '.feed-shared-update-v2__description',
          '.update-components-text',
          '.feed-shared-inline-show-more-text',
          '.feed-shared-text'
        ];

        let text = '';
        for (const selector of textSelectors) {
          const textElement = post.querySelector(selector);
          if (textElement) {
            text = textElement.innerText.trim();
            break;
          }
        }

        // If no text found in specific selectors, try getting all text from the post
        if (!text) {
          text = post.innerText.trim();
        }

        // Clean up text: remove excessive whitespace and newlines
        text = text.replace(/\s+/g, ' ').trim();

        // Only add if we have meaningful text (at least 10 characters)
        if (text && text.length > 10) {
          scrapedPosts.set(id, { id, text });
          console.log(`[Scraper] Extracted post ${scrapedPosts.size}/${targetCount}: ${text.substring(0, 50)}...`);
        }
      });

      // Check if we've reached our target
      if (scrapedPosts.size >= targetCount) {
        console.log(`[Scraper] ✅ Reached target of ${targetCount} posts`);
        break;
      }

      // Scroll down to load more content
      scrollCount++;
      console.log(`[Scraper] Scroll ${scrollCount}/${maxScrolls}, collected ${scrapedPosts.size}/${targetCount} posts`);
      
      window.scrollTo(0, document.body.scrollHeight);
      
      // Random delay between 1.5s - 2.5s to mimic human behavior and allow content to load
      const delay = 1500 + Math.random() * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }

    // Convert Map to Array
    const results = Array.from(scrapedPosts.values());
    console.log(`[Scraper] ✅ Scraping complete! Collected ${results.length} posts`);
    console.log('[Scraper] Results:', results);
    
    return results;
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

    async function handleSearch() {
      // Prevent double-clicks
      if (isScanning) {
        console.log('[Scraper] Already scanning, please wait...');
        return;
      }

      const query = input.value.trim();
      const depth = parseInt(select.value, 10);
      
      if (!query) {
        alert('Please enter a search query!');
        return;
      }

      // Update button state
      isScanning = true;
      button.textContent = 'Scanning...';
      button.disabled = true;
      
      try {
        console.log(`[Scraper] Query: "${query}", Depth: ${depth} posts`);
        
        // Scrape the feed
        const posts = await scrapeFeed(depth);
        
        console.log('[Scraper] ===== SCRAPED DATA =====');
        console.log(JSON.stringify(posts, null, 2));
        console.log('[Scraper] =====================');
        
        // TODO: Send posts + query to OpenAI for semantic search
        alert(`Scraped ${posts.length} posts!\n\nQuery: "${query}"\n\nCheck the Console (F12) to see the extracted data.`);
        
      } catch (error) {
        console.error('[Scraper] Error during scraping:', error);
        alert('An error occurred while scraping. Check the console for details.');
      } finally {
        // Reset button state
        isScanning = false;
        button.textContent = 'Find Post';
        button.disabled = false;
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
