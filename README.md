# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.3.0 — Chat Library

### Features
- Extension popup and dashboard.
- Website CSS editor with apply, undo, reset, copy and element selection.
- Per-page styles with enable/disable and delete controls.
- Chat Library: manually save ChatGPT conversation links with title, folder, tags and notes.
- Search saved conversations, filter by folder and show bookmarked items.
- Create, rename and delete folders. Deleting a folder moves its saved links to General.
- Projects, reusable instruction profiles and project handoff briefs.
- JSON export/import.

### Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

### Important limitations
- Chat Library stores conversation links that the user manually adds. It does not automatically read or scrape ChatGPT conversation history.
- The extension does not bypass ChatGPT usage limits or model context limits.
- It does not collect ChatGPT credentials or call private ChatGPT endpoints.
- Instruction profiles are copied for use in ChatGPT; automatic insertion is not included.
- All data is stored locally in browser extension storage.
