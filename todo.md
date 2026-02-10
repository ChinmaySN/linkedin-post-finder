# Project TODO — linkedin-semantic-finder

This checklist is intended to guide development and delivery of the Chrome Extension (Manifest V3).

## Project setup
- [ ] Create project directory and initialize git (already done).
- [ ] Add `.gitignore`, `README.md` (already done).
- [ ] Add `todo.md` (this file).
- [ ] Add `LICENSE` and `CONTRIBUTING.md`.
- [ ] Add `CODE_OF_CONDUCT.md` (if public).

## Manifest (manifest.json)
- [ ] Create `manifest.json` for Manifest V3 with correct `manifest_version`.
- [ ] Set `name`, `version`, `description`, `icons`.
- [ ] Define `action` (popup) or `options_ui` if options page is used.
- [ ] Configure `background.service_worker` and scripts.
- [ ] Add minimum necessary `permissions` and `host_permissions`.
- [ ] Add `content_scripts` entries (matches, js, css) only when required.

## Core extension files
- [ ] `manifest.json` (MV3)
- [ ] `src/` or `extension/` folder structure
  - [ ] `src/background.js` or `src/background.ts` (service worker)
  - [ ] `src/contentScript.js` (content scripts)
  - [ ] `src/popup/` (popup HTML/CSS/JS)
  - [ ] `src/options/` (options page)
  - [ ] `icons/` (16/48/128)
- [ ] `assets/` for images and other static files

## Development tooling
- [ ] Initialize `package.json` (if using Node tooling): `npm init -y`.
- [ ] Add build tools if needed (e.g., `webpack`, `esbuild`, `rollup`).
- [ ] Add linter: `eslint` (with recommended config for browser/extension).
- [ ] Add formatter: `prettier` and integrate with ESLint.
- [ ] Add TypeScript if desired and `tsconfig.json`.
- [ ] Add `husky` + `lint-staged` for pre-commit checks.

## Local development & testing
- [ ] Add developer instructions in `README.md` for loading unpacked extension:
  - Open `chrome://extensions` → enable `Developer mode` → `Load unpacked` → point to build/unpacked folder.
- [ ] Create `npm` scripts: `build`, `watch`, `lint`, `format`.
- [ ] Create small test harness for content scripts (local HTML pages) and background messages.
- [ ] Add automated tests (unit tests for utilities) with `jest` or similar.

## Build & packaging
- [ ] Configure build output folder (`dist/` or `build/`).
- [ ] Ensure `manifest.json` is copied to the build output.
- [ ] Create a build script to produce an unpacked folder for testing/publishing.
- [ ] Optionally create an automated packaging script to produce a `.zip` for the Chrome Web Store.

## CI / Automation
- [ ] Add GitHub Actions workflow to:
  - Run lint, format check, unit tests on PRs.
  - Build and optionally upload a build artifact.
- [ ] Add a release workflow to tag and build a release artifact.

## Security & privacy
- [ ] Minimize permissions — request only what you need.
- [ ] Document why each permission is required in `README` or `SECURITY.md`.
- [ ] Avoid injecting third-party scripts; host libraries in `node_modules` and bundle.
- [ ] Sanitize any user input before using it in DOM or network calls.

## User experience
- [ ] Design a small, clear popup UI for primary actions.
- [ ] Provide an options page for user settings/preferences.
- [ ] Add clear privacy/usage messaging: what data is read, stored, or sent.

## Analytics & error reporting (optional)
- [ ] If using analytics, document it clearly and allow opt-out.
- [ ] Add optional error reporting (Sentry) if useful — ensure no PII is sent.

## Internationalization (optional)
- [ ] Use `_locales/` for strings if localizing.

## Chrome Web Store publishing
- [ ] Create or obtain a publisher account.
- [ ] Prepare listing assets: screenshots, icons, promo images, description.
- [ ] Bump `version` in `manifest.json` for each release.
- [ ] Prepare `privacy policy` and `support` links as required.

## Documentation
- [ ] Expand `README.md` with setup, development, testing, and publish instructions.
- [ ] Add `CHANGELOG.md` and use conventional commits for easy release notes.

## Maintenance & housekeeping
- [ ] Add Dependabot or similar for dependency updates.
- [ ] Schedule periodic security reviews and audits of permissions.

## Git / repo housekeeping
- [ ] Protect `main` branch (require PR reviews, CI passing).
- [ ] Add issue/PR templates for contributors.

---

Quick local commands (examples):

```bash
# install deps (if using node tooling)
npm install

# build
npm run build

# load unpacked extension from the build output
# (chrome://extensions → Load unpacked → select dist/)
```

If you want, I can scaffold the minimal MV3 files (`manifest.json`, popup, background) next.
