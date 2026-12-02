# NKK Chat Companion — Product Roadmap

## Product direction
One local-first browser companion for ChatGPT workflow management and user-controlled website customization. Keep the extension modular so chat tools, website tools and productivity tools can evolve independently.

## Core product rules
- Preserve user data and working features between versions.
- Store project metadata, profiles, bookmarks, labels and website CSS locally by default.
- Never claim to remove ChatGPT subscription, message, model-context or server-side limits.
- Do not collect ChatGPT passwords, session tokens or account credentials.
- Prefer user-visible, user-approved actions over hidden automation.
- Website customization must not rewrite source newspaper text, photographs or editorial page content unless the user explicitly asks.

## Milestones

### 0.1.0 — Foundation (created)
- MV3 extension structure for Chrome and Edge.
- Popup and local dashboard.
- Website CSS editor overlay with apply, undo, reset and per-page persistence.
- Element selector that inserts a CSS selector.
- Project list, reusable instruction profiles and local handoff briefs.
- JSON data export/import.

### 0.2.0 — Chat organization
- Conversation metadata: folders, tags, bookmarks and notes.
- Search/filter dashboard.
- Bulk archive/delete only where the supported ChatGPT UI allows safe actions.
- Preserve labels and metadata locally; never imply they modify OpenAI server records unless confirmed.

### 0.3.0 — Website Designer
- Better element picker and selector preview.
- CSS presets and page-specific profiles.
- Visual controls for spacing, typography, colours, borders and layout.
- One-click revert and per-site enable/disable.
- Test on Eenadu e-paper first; preserve newspaper page images, Telugu text and columns.

### 0.4.0 — Productivity dashboard
- Full dashboard navigation and project cards.
- Dedicated settings and theme controls.
- Searchable projects, prompts and handoffs.
- Backup/restore and import validation.

### 0.5.0 — AI-assisted workflows
- User-approved workflow to prepare a design prompt from the selected page/element.
- Use the user's normal ChatGPT browser session only through visible UI interactions where technically reliable and permitted.
- Provide manual copy/open-in-ChatGPT fallback.
- No private endpoint, credential extraction or API billing bypass.

### 0.6.0 — Release and maintenance
- Public GitHub release metadata and update notification.
- Versioned migrations for local storage.
- Automated lint/manifest validation.
- Compatibility checks for current Chrome and Edge.

## Immediate next tasks
1. Add CSS preset library and safe style reset.
2. Add website list with enable/disable and edit actions.
3. Improve element selection to show the selected element's tag, classes and selector.
4. Add folders, tags and bookmarks to the chat metadata module.
5. Add a test checklist for ChatGPT and Eenadu pages.
