# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.2.0 — Website Designer improvements

### Features
- Extension popup and dashboard.
- On-demand website CSS editor with apply, undo, reset and copy.
- Hover-to-highlight element picker; click to insert a CSS selector.
- Escape cancels element selection.
- Per-page styles saved locally, with enable/disable and delete controls in the dashboard.
- Projects, reusable instruction profiles and project handoff briefs.
- JSON export/import.

### Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

### Notes
- This build has been syntax-checked; test it in Chrome/Edge before relying on it.
- The editor changes page presentation using CSS. It does not edit the website's server-side source.
- Saved styles are keyed by origin and pathname. Query parameters are intentionally excluded.
- The extension does not bypass ChatGPT usage limits or model context limits.
- It does not collect ChatGPT credentials or call private ChatGPT endpoints.
- Instruction profiles are copied for use in ChatGPT; automatic prompt injection is not included.

All data is stored locally in browser extension storage.
