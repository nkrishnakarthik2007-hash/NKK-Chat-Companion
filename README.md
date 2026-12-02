# NKK Chat Companion

A local-first Chrome/Edge Manifest V3 productivity companion for ChatGPT and the web.

## Current build: 0.1.0 — Foundation

### Included
- Popup with quick access to the page designer, dashboard and ChatGPT.
- On-demand website CSS editor injected into the active page.
- Element selector that inserts a CSS selector into the editor.
- Per-page CSS persistence using `chrome.storage.local`.
- Dashboard with projects, reusable instruction profiles, website styles and project handoff briefs.
- JSON export/import for local companion data.
- LearnMitra, Programming and English starter instruction profiles.

### Install locally
1. Download or clone this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable **Developer mode**.
4. Choose **Load unpacked**.
5. Select the repository folder.

### Important boundaries
- The extension does not bypass ChatGPT Go usage limits or model context limits.
- It does not use private ChatGPT endpoints, scrape account credentials, or impersonate an API.
- Instruction profiles are currently copied into the clipboard for use in ChatGPT; automatic prompt insertion is a later, compatibility-sensitive feature.
- Website CSS changes are local to the browser and can break page layouts. Use Reset to clear the preview.

### Roadmap
- 0.2.0: conversation metadata, bookmarks, tags, folders and safer bulk actions.
- 0.3.0: long-chat handoff improvements, searchable project library and templates.
- 0.4.0: richer dashboard, settings, theme controls and website editor presets.
- 0.5.0: AI-assisted CSS generation workflow with user-approved integration options.
- 0.6.0: import/export improvements, backup scheduling and GitHub release update flow.

## Privacy
All extension data is stored locally in the browser. No external analytics or remote server is included in this foundation build.