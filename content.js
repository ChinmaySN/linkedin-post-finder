// LinkedIn Semantic Finder - DIAGNOSTIC MODE
// This script logs everything to help debug injection issues

(function() {
  'use strict';

  const RED_BOX_ID = 'linkedin-finder-test-box';
  let currentUrl = window.location.href;
  let injectionAttempts = 0;

  console.log('[LinkFinder] 🚀 Extension loaded at:', new Date().toISOString());
  console.log('[LinkFinder] Initial URL:', currentUrl);

  /**
   * Check if we're on a LinkedIn Activity page
   */
  function isActivityPage() {
    const isActivity = window.location.href.includes('/recent-activity/');
    console.log('[LinkFinder] Is activity page?', isActivity, '| URL:', window.location.href);
    return isActivity;
  }

  /**
   * Create a red test box for visibility
   */
  function createRedBox() {
    const box = document.createElement('div');
    box.id = RED_BOX_ID;
    box.style.cssText = `
      background: red;
      height: 50px;
      width: 100%;
      z-index: 9999;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      font-size: 16px;
      position: relative;
    `;
    box.textContent = '🔴 LINKFINDER TEST BOX - INJECTION SUCCESSFUL';
    return box;
  }

  /**
   * Diagnostic: Find and log all possible containers
   */
  function diagnosticContainers() {
    console.log('[LinkFinder] 🔍 === DIAGNOSTIC SCAN START ===');
    
    const selectors = [
      '.scaffold-layout__main',
      '.core-rail',
      'main',
      '.feed-shared-update-v2',
      '.profile-creator-shared-feed-update__container',
      '[data-view-name="profile-recent-activity"]',
      '.scaffold-layout',
      '.scaffold-finite-scroll',
      '.pvs-list'
    ];

    selectors.forEach(selector => {
      const element = document.querySelector(selector);
      if (element) {
        console.log(`[LinkFinder] ✅ FOUND: ${selector}`, element);
        console.log(`[LinkFinder]    → Tag: ${element.tagName}, Classes: ${element.className}`);
        console.log(`[LinkFinder]    → Children count: ${element.children.length}`);
      } else {
        console.log(`[LinkFinder] ❌ NOT FOUND: ${selector}`);
      }
    });

    console.log('[LinkFinder] 🔍 === DIAGNOSTIC SCAN END ===');
  }

  /**
   * Attempt injection into all possible targets
   */
  function attemptInjection() {
    injectionAttempts++;
    console.log(`[LinkFinder] 💉 Injection attempt #${injectionAttempts}`);

    // Check if already injected
    if (document.getElementById(RED_BOX_ID)) {
      console.log('[LinkFinder] ⚠️ Red box already injected, skipping...');
      return true;
    }

    // Run diagnostic first
    diagnosticContainers();

    // Try injection targets in order of preference
    const targets = [
      { selector: '.scaffold-layout__main', method: 'prepend' },
      { selector: '.core-rail', method: 'prepend' },
      { selector: 'main', method: 'prepend' },
      { selector: '.scaffold-finite-scroll', method: 'prepend' },
      { selector: '.pvs-list', method: 'before' },
      { selector: 'body', method: 'prepend' } // Last resort
    ];

    for (const target of targets) {
      const element = document.querySelector(target.selector);
      if (element) {
        console.log(`[LinkFinder] 🎯 Attempting injection into: ${target.selector}`);
        
        try {
          const redBox = createRedBox();
          
          if (target.method === 'prepend') {
            element.prepend(redBox);
          } else if (target.method === 'before') {
            element.parentNode.insertBefore(redBox, element);
          }
          
          console.log(`[LinkFinder] ✅ SUCCESS! Red box injected into ${target.selector}`);
          return true;
        } catch (error) {
          console.error(`[LinkFinder] ❌ Injection failed for ${target.selector}:`, error);
        }
      }
    }

    console.log('[LinkFinder] ❌ All injection attempts failed!');
    return false;
  }

  /**
   * Remove the red box
   */
  function removeRedBox() {
    const box = document.getElementById(RED_BOX_ID);
    if (box) {
      box.remove();
      console.log('[LinkFinder] 🗑️ Red box removed');
    }
  }

  /**
   * Handle URL changes
   */
  function handleUrlChange() {
    const newUrl = window.location.href;
    
    if (newUrl !== currentUrl) {
      console.log('[LinkFinder] 🔄 URL changed from:', currentUrl);
      console.log('[LinkFinder] 🔄 URL changed to:', newUrl);
      currentUrl = newUrl;
      
      if (isActivityPage()) {
        console.log('[LinkFinder] ✅ On activity page, will attempt injection...');
        // Wait for content to load
        setTimeout(() => {
          attemptInjection();
        }, 500);
      } else {
        console.log('[LinkFinder] ⚠️ Not on activity page, removing red box if present');
        removeRedBox();
      }
    }
  }

  /**
   * Initialize
   */
  function init() {
    console.log('[LinkFinder] 🎬 Initializing...');

    // Initial check
    if (isActivityPage()) {
      console.log('[LinkFinder] ✅ Initial page is activity page');
      // Try multiple times with delays (LinkedIn loads content dynamically)
      setTimeout(() => attemptInjection(), 500);
      setTimeout(() => attemptInjection(), 1500);
      setTimeout(() => attemptInjection(), 3000);
    }

    // Monitor URL changes via setInterval
    console.log('[LinkFinder] 🔁 Starting URL monitor (1s interval)');
    setInterval(handleUrlChange, 1000);

    // Also use MutationObserver for DOM changes
    console.log('[LinkFinder] 👀 Starting MutationObserver');
    const observer = new MutationObserver(() => {
      handleUrlChange();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    console.log('[LinkFinder] ✅ Initialization complete');
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    console.log('[LinkFinder] ⏳ Waiting for DOMContentLoaded...');
    document.addEventListener('DOMContentLoaded', init);
  } else {
    console.log('[LinkFinder] ✅ DOM already loaded, starting immediately');
    init();
  }

})();
