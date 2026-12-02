# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.4.0 — Website Design Studio

### Features
- Extension popup and dashboard.
- Website Design Studio with Modern, Minimal and Soft presets.
- Visual accent-colour, corner-radius and toolbar-spacing controls.
- Presets target navigation and interface controls; original article text, images and page columns are not targeted by the presets.
- Element picker and custom CSS editor.
- Apply, undo, reset, copy and per-page style persistence.
- Chat Library: manually save ChatGPT conversation links with folders, tags, bookmarks and notes.
- Search saved conversations and filter by folder or bookmark.
- Projects, reusable instruction profiles, project handoffs and JSON export/import.

### Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

### Important limitations
- This build has been syntax-checked; test it in Chrome/Edge before relying on it.
- CSS presets target common navigation and toolbar selectors. Website structures differ, so a preset may need custom selector adjustments on some sites.
- The custom CSS editor can affect any selector you enter; review custom CSS carefully if preserving page content is important.
- Chat Library stores links that the user manually adds. It does not automatically read or scrape ChatGPT conversation history.
- The extension does not bypass ChatGPT usage limits or model context limits.
- It does not collect ChatGPT credentials or call private ChatGPT endpoints.
- All data is stored locally in browser extension storage.
