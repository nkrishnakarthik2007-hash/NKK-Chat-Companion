# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.5.0 — AI-assisted Design Workflow

### Features
- Extension popup and dashboard.
- Website Design Studio with Modern, Minimal and Soft presets.
- Visual accent-colour, corner-radius and toolbar-spacing controls.
- Presets target navigation and interface controls; original article text, images and page columns are not targeted by the presets.
- Element picker and custom CSS editor with apply, undo, reset, copy and per-page persistence.
- AI design prompt builder using the current page title/URL, selected element selector and current CSS.
- Copy the prepared design brief and open the user's normal ChatGPT session to request CSS suggestions.
- User reviews and manually applies generated CSS; no hidden AI calls or API key required.
- Chat Library: manually save ChatGPT conversation links with folders, tags, bookmarks and notes.
- Search saved conversations and filter by folder or bookmark.
- Projects, reusable instruction profiles, project handoffs and JSON export/import.

### Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

### AI-assisted design workflow
1. Open a website and click the extension icon.
2. Choose **Website Design Studio**.
3. Open **Elements** and select a page element.
4. Open **CSS** and click **Prepare AI design prompt**.
5. Copy the prompt, open ChatGPT, paste it and ask for a CSS proposal.
6. Review the returned CSS, paste it into the CSS editor and click **Apply CSS**.

### Important limitations
- The AI workflow prepares a prompt for the user's normal ChatGPT session. It does not automatically read ChatGPT's answer or inject generated CSS.
- Chat Library stores links that the user manually adds. It does not automatically read or scrape ChatGPT conversation history.
- The extension does not bypass ChatGPT usage limits or model context limits.
- It does not collect ChatGPT credentials or call private ChatGPT endpoints.
- CSS presets target common navigation and toolbar selectors. Website structures differ, so a preset may need custom selector adjustments on some sites.
- Custom CSS can affect any selector entered; review it carefully when preserving source content is important.
- All data is stored locally in browser extension storage.
