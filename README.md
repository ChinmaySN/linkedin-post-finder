# LinkedIn Semantic Finder

LinkedIn Semantic Finder is a small browser extension (Manifest V3) that injects a simple semantic search UI onto LinkedIn "Recent activity" pages. It scans a specified number of your activity posts, sends them (locally) to a GitHub Models API using a personal access token, and highlights the post that best matches your natural-language query.

## Features
- Injects a lightweight search bar on LinkedIn activity pages (URLs containing `/recent-activity/`).
- Scrapes the most recent posts from the activity feed (configurable: 10 or 30 posts).
- Sends the posts and your natural-language query to GitHub Models (free models) for semantic matching.
- Highlights the best matching post on the page and shows a short reasoning/confidence.

## Quick Install (Developer / Local)
1. Clone this repo or download the folder.
2. Open Chrome (or any Chromium-based browser) and go to `chrome://extensions/`.
3. Enable **Developer mode** (toggle in the top-right).
4. Click **Load unpacked** and select this repository folder (`linkedin-semantic-finder`).
5. The extension icon should appear in your toolbar.

## Configure the GitHub Models Token
1. Click the extension icon and open the popup (Settings).
2. Enter a GitHub Personal Access Token (PAT) that starts with `github_pat_` in the input field and click **Save Settings**.
	- The extension stores this token locally via `chrome.storage.local`.
	- The token is used to call GitHub Models inference endpoints. If you don't have a token, create one at https://github.com/settings/tokens.
3. If the token is invalid or missing, analysis requests will return an error — the popup will show a message.

Important: Only use a PAT you trust. This extension stores the token locally in the browser extension storage.

## How to Use
1. Open LinkedIn and navigate to an activity or profile activity page (URL contains `/recent-activity/`).
2. The semantic search bar will be injected at the top of the feed. If it doesn't appear immediately, try scrolling the page or waiting a few seconds (page is a single-page app).
3. Enter a natural-language description of the post you're looking for. Examples:
	- "Post announcing a product launch"
	- "Shared article about remote work benefits"
4. Choose how many recent posts to scan (`Last 10 Posts` or `Last 30 Posts`) and click **Find Post**.
5. The extension will:
	- Scroll the feed to collect posts (up to the chosen depth),
	- Send the posts + query to the GitHub Models API,
	- Highlight the best matching post on the page and display confidence & reasoning.

## Troubleshooting
- If the extension shows "GitHub token missing" or "Invalid GitHub token": open the popup and re-enter a valid `github_pat_...` token.
- If no posts are found: try scrolling down manually to load more posts before running the search, or increase the scanned depth.
- If the AI response fails (rate limit or server errors): wait a few seconds and try again. The background service includes limited retry logic.
- Check the browser console (DevTools) for detailed logs from the content and background scripts.

## Development Notes
- Manifest: `manifest.json` (Manifest V3)
- Popup UI: `popup.html`, `popup.js`
- Content injection & scraping: `content.js`
- Background service worker / AI calls: `background.js`
- CSS used for popup and injected UI: `styles.css`

## Security & Privacy
- The extension sends scraped post text and your search query to GitHub Models API using the token you provide; the token is stored in the extension's local storage.
- Do not share your token publicly. Revoke it from GitHub Settings if you suspect it has been compromised.

## Contributing
- Issues and PRs are welcome. Keep changes focused and test on a Chromium browser.

## License
This repository does not include a license file. Add one if you plan to publish the extension.

---
If you want, I can also commit this README and push it to `https://github.com/ChinmaySN/linkedin-post-finder` from this machine — do you want me to proceed with that push now?
