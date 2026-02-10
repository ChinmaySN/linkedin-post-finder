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
  
  // Mark as external element for React (prevent hydration errors)
  container.setAttribute('data-extension-injected', 'true');
  container.setAttribute('data-react-ignore', 'true');
  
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
  
  // Use requestAnimationFrame to defer insertion after React render cycle
  requestAnimationFrame(() => {
    try {
      // Double-check the element is still valid and in DOM
      if (activitySection && activitySection.parentElement && document.body.contains(activitySection)) {
        // Insert the container BEFORE the Activity section
        activitySection.parentElement.insertBefore(container, activitySection);
        
        // Attach event listener after insertion
        setTimeout(() => {
          attachEventListeners();
        }, 100);
        
        console.log('[LinkedIn Semantic Finder] Search bar injected successfully');
      }
    } catch (error) {
      console.warn('[LinkedIn Semantic Finder] Injection error:', error);
    }
  });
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
    
    // Longer delay to let LinkedIn and React finish rendering
    setTimeout(tryInjectSearchBar, 1500);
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
    setTimeout(tryInjectSearchBar, 2000);
  });
} else {
  // Try multiple times with increasing delays to catch dynamic content
  // Longer delays to avoid React hydration conflicts
  setTimeout(tryInjectSearchBar, 1000);
  setTimeout(tryInjectSearchBar, 2500);
  setTimeout(tryInjectSearchBar, 4000);
}

console.log('[LinkedIn Semantic Finder] Content script loaded');

// ============================================
// DATA COLLECTION & SCRAPING LOGIC
// ============================================

let isScanning = false;

// Attach event listeners to the search bar elements
function attachEventListeners() {
  const findBtn = document.getElementById('semantic-find-btn');
  if (findBtn) {
    findBtn.addEventListener('click', handleFindPostClick);
    console.log('[LinkedIn Semantic Finder] Event listeners attached');
  }
}

// Handle "Find Post" button click
async function handleFindPostClick() {
  if (isScanning) {
    console.log('[LinkedIn Semantic Finder] Already scanning...');
    return;
  }
  
  const rangeSelect = document.getElementById('semantic-search-range');
  const maxPosts = parseInt(rangeSelect?.value || '10', 10);
  
  console.log(`[LinkedIn Semantic Finder] Starting scan for ${maxPosts} posts...`);
  
  // Update button state
  const findBtn = document.getElementById('semantic-find-btn');
  const originalText = findBtn.textContent;
  findBtn.textContent = 'Scanning...';
  findBtn.disabled = true;
  
  isScanning = true;
  
  try {
    const posts = await scrapeFeed(maxPosts);
    console.log(`[LinkedIn Semantic Finder] Scraped ${posts.length} posts:`);
    console.log(JSON.stringify(posts, null, 2));
  } catch (error) {
    console.error('[LinkedIn Semantic Finder] Error during scraping:', error);
  } finally {
    // Restore button state
    findBtn.textContent = originalText;
    findBtn.disabled = false;
    isScanning = false;
  }
}

// Main scraping function - scrolls and extracts posts
async function scrapeFeed(maxPosts) {
  const scrapedPosts = [];
  const seenIds = new Set();
  let scrollAttempts = 0;
  let noNewPostsCount = 0;
  const maxScrollAttempts = 5;
  
  while (scrapedPosts.length < maxPosts && noNewPostsCount < maxScrollAttempts) {
    // Extract posts from current view
    const currentPosts = extractPostsFromDOM();
    
    let newPostsFound = 0;
    for (const post of currentPosts) {
      if (!seenIds.has(post.id) && scrapedPosts.length < maxPosts) {
        seenIds.add(post.id);
        scrapedPosts.push(post);
        newPostsFound++;
      }
    }
    
    console.log(`[LinkedIn Semantic Finder] Scroll ${scrollAttempts + 1}: Found ${newPostsFound} new posts (Total: ${scrapedPosts.length}/${maxPosts})`);
    
    // Check if we found new posts
    if (newPostsFound === 0) {
      noNewPostsCount++;
    } else {
      noNewPostsCount = 0; // Reset counter
    }
    
    // Stop if we have enough posts
    if (scrapedPosts.length >= maxPosts) {
      break;
    }
    
    // Scroll to load more posts
    window.scrollTo(0, document.body.scrollHeight);
    scrollAttempts++;
    
    // Random delay to simulate human behavior (2-4 seconds)
    const delay = 2000 + Math.random() * 2000;
    await sleep(delay);
  }
  
  return scrapedPosts;
}

// Extract posts from the current DOM
function extractPostsFromDOM() {
  const posts = [];
  
  // LinkedIn post selectors (multiple patterns for robustness)
  const postSelectors = [
    '.feed-shared-update-v2',
    '.occludable-update',
    '[data-urn*="activity"]'
  ];
  
  let postElements = [];
  for (const selector of postSelectors) {
    const elements = document.querySelectorAll(selector);
    if (elements.length > 0) {
      postElements = Array.from(elements);
      break;
    }
  }
  
  for (const postElement of postElements) {
    try {
      // Skip promoted posts
      const postText = postElement.textContent || '';
      if (postText.includes('Promoted') || postText.includes('Sponsored')) {
        continue;
      }
      
      // Extract post ID from data-urn attribute
      const postId = extractPostId(postElement);
      if (!postId) continue;
      
      // Extract post text content
      const text = extractPostText(postElement);
      if (!text || text.trim().length === 0) continue;
      
      posts.push({
        id: postId,
        text: text.trim()
      });
    } catch (error) {
      console.warn('[LinkedIn Semantic Finder] Error extracting post:', error);
    }
  }
  
  return posts;
}

// Extract post ID from element
function extractPostId(element) {
  // Try data-urn attribute
  const dataUrn = element.getAttribute('data-urn');
  if (dataUrn) {
    return dataUrn;
  }
  
  // Try finding urn in child elements
  const urnElement = element.querySelector('[data-urn]');
  if (urnElement) {
    return urnElement.getAttribute('data-urn');
  }
  
  // Fallback: use a unique identifier from the element
  const id = element.getAttribute('id') || element.getAttribute('data-id');
  if (id) {
    return id;
  }
  
  return null;
}

// Extract post text content
function extractPostText(element) {
  // Common LinkedIn post text selectors
  const textSelectors = [
    '.feed-shared-update-v2__description',
    '.update-components-text',
    '.feed-shared-text',
    '.feed-shared-inline-show-more-text',
    '[data-test-id="main-feed-activity-card__commentary"]',
    '.feed-shared-update-v2__commentary'
  ];
  
  for (const selector of textSelectors) {
    const textElement = element.querySelector(selector);
    if (textElement) {
      // Get visible text and clean up whitespace
      let text = textElement.textContent || textElement.innerText || '';
      
      // Remove excessive whitespace
      text = text.replace(/\s+/g, ' ').trim();
      
      // Remove "see more" / "see less" text
      text = text.replace(/…see more$/i, '').replace(/see less$/i, '').trim();
      
      if (text.length > 0) {
        return text;
      }
    }
  }
  
  return '';
}

// Sleep utility function
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
