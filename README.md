# LinkedIn Semantic Finder

LinkedIn Semantic Finder is a Chrome extension that helps you find specific LinkedIn activity posts by using semantic search over the posts on an activity (Recent activity) page.

Features
- Injects a simple search bar into LinkedIn activity pages.
- Scrapes a configurable number of recent posts from the page, sends them for semantic analysis, and highlights the best matching post.
- Uses a GitHub Models token (github_pat_...) to access AI models from the browser extension background script.

Quick Start (Install locally)
1. Clone or download this repository to your machine.
2. Open Chrome and go to chrome://extensions/.
3. Enable "Developer mode" (toggle in the top-right).
4. Click "Load unpacked" and select this repository's folder (the folder that contains manifest.json).
5. The extension should appear in the toolbar (LinkedIn Semantic Finder). Pin it if desired.

Configure GitHub Models Token
1. Click the extension icon and open the popup.
2. In GitHub, create a Personal Access Token:
   - Go to https://github.com/settings/tokens
   - Click "Generate new token" (fine to use "Personal access tokens (classic)" if shown).
   - Give it a descriptive name and expiration (choose what you prefer).
   - Under scopes, no special repo scopes are required for model usage; keep the token minimal. Copy the token.
3. Paste the token into the popup input (token must start with: github_pat_...) and click "Save Settings".

How to use
1. Open a LinkedIn profile and navigate to the "Activity" -> "Posts" or to a page containing /recent-activity/ in the URL.
2. Wait for the page to load and then use the injected search bar at the top of the feed.
3. Enter a plain-language query describing the post you're looking for (e.g., "announcing our new product launch" or "hiring for frontend engineer").
4. Choose how many recent posts to scan (10 or 30) and click "Find Post".
5. The extension will scan posts on the page, analyze them, and highlight the best match. A badge and border will mark the matched post.

Troubleshooting
- If no search bar appears, ensure you're on a LinkedIn activity page (URL contains /recent-activity/) and that the extension is enabled.
- If the extension can't find posts, scroll down on the activity feed to load more items and try again.
- If AI analysis fails or returns an error, check that the GitHub token was saved correctly in the popup and starts with "github_pat_".

Privacy & Safety
- The extension stores the GitHub token in Chrome's local extension storage (chrome.storage.local). Keep your token secure and revoke it from GitHub if compromised.
- The extension reads visible post text from the LinkedIn page to perform analysis. It does not send your LinkedIn credentials.

Development
- manifest.json, content.js, popup.html, popup.js and background.js are the main files. Modify them to change scraping or AI behavior.

License
- MIT License (or choose your preferred license).

