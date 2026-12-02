# NKK Chat Companion

Local-first Chrome and Edge Manifest V3 companion for ChatGPT productivity and website customization.

## Current build: 0.8.0 — Theme Manager

### Features
- Website Design Studio with Modern, Minimal and Soft presets.
- Theme Manager with five built-in themes: Modern, Minimal, Soft, Dark and Glass.
- Create custom themes, edit CSS, duplicate, rename, delete and export individual themes.
- Import individual themes or theme collections from JSON.
- Preview a theme temporarily for eight seconds before applying.
- Apply a theme to the active website and assign it to that site origin for future pages.
- Element picker, custom CSS editor, AI prompt handoff, Chat Library, projects and JSON backup.
- GitHub version checker, downloadable PowerShell updater for personal Edge installs, and validation workflow.
- CSS safety checks block risky external imports/resources and malformed CSS before applying.

## Updating your personal Edge installation from GitHub

The popup checks the GitHub manifest and provides the latest ZIP plus `tools/update-edge.ps1`. Download the PowerShell updater, run it, select the existing unpacked extension folder (the folder containing `manifest.json`), and let it create a timestamped backup and copy the newest GitHub files. Finally open `edge://extensions` and click **Reload** on NKK Chat Companion. The updater does not touch browser-local extension storage, so saved themes and settings remain in Edge.

This is a personal Developer Mode update workflow. An unpacked extension cannot silently overwrite its own files. Fully automatic background updates require a signed CRX and a supported external installation/update URL, or publishing through Edge Add-ons.

## Install
1. Download and extract this repository.
2. Open `edge://extensions` or `chrome://extensions`.
3. Enable Developer mode and choose **Load unpacked**.
4. Select the extracted repository folder.

## Theme Manager
Open the dashboard and select Theme Manager. Create or edit themes, preview them temporarily, or apply them to the current site. Applying saves the CSS for the current page and assigns the theme to the website origin for other pages on that site. Export and import use JSON files.

Built-in themes target common navigation and toolbar selectors. Custom CSS can affect any page element, so review it before applying if original page content must remain unchanged.

## Privacy and limitations
- Themes, assignments and other extension data are stored locally in browser extension storage.
- Applying a theme requires an active normal website tab; browser-internal pages cannot be styled.
- Preview is temporary and not persisted.
- AI workflow is a manual ChatGPT handoff; it does not read ChatGPT responses or inject CSS automatically.
- Chat Library does not scrape ChatGPT history.
- The extension does not bypass ChatGPT usage/context limits, collect credentials or call private ChatGPT endpoints.
- Browser testing in Chrome and Edge is still required.
