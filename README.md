# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.6.0 — Reliability and Update Checker

### Features
- Website Design Studio with Modern, Minimal and Soft presets.
- Visual accent-colour, corner-radius and toolbar-spacing controls.
- Element picker and custom CSS editor with apply, undo, reset, copy and per-page persistence.
- AI design prompt builder using page title/URL, selected element selector and current CSS.
- Manual ChatGPT handoff: copy the prompt, open ChatGPT, review the proposed CSS and apply it yourself.
- Chat Library with manually saved conversation links, folders, tags, bookmarks and notes.
- Projects, reusable instruction profiles, project handoffs and JSON export/import.
- Popup GitHub version checker compares the installed version with the manifest on the main branch.
- Update checker provides a ZIP download link when a newer version is found.

## Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

## Check for updates
1. Open the extension popup.
2. Click **Check now** under GitHub updates.
3. If an update is available, download the ZIP and extract it.
4. In the browser extensions page, reload the extension from its updated unpacked folder.

This is a manual update helper, not silent self-updating. Chrome/Edge control extension installation and update permissions. For a published Web Store build, the browser's normal update mechanism should be used.

## AI design workflow
1. Open a website and launch Website Design Studio.
2. Select an element in the Elements tab.
3. In the CSS tab, prepare and copy the AI design prompt.
4. Open ChatGPT, paste the prompt and request CSS.
5. Review the CSS before applying it.

## Limitations and privacy
- The AI workflow does not automatically read ChatGPT's answer or inject generated CSS.
- The Chat Library does not scrape ChatGPT history.
- This extension does not bypass ChatGPT usage or model context limits.
- It does not collect ChatGPT credentials or call private ChatGPT endpoints.
- Built-in presets target common navigation/toolbar selectors. Custom CSS can affect any selector you enter.
- All extension data is stored locally in browser extension storage. The update checker only reads the public repository manifest.
