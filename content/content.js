(() => {
  if (window.__nkkCompanionLoaded) return;
  window.__nkkCompanionLoaded = true;

  const ROOT_ID = "nkk-companion-root";
  const STYLE_ID = "nkk-companion-user-style";
  const storageKey = "websiteStyles";
  const pageKey = location.origin + location.pathname;
  let styleNode = null;
  let appliedCss = "";
  let styleEnabled = true;
  let undoStack = [];
  let selectorActive = false;
  let hoveredElement = null;
  let hoveredOutline = "";
  let selectedElementInfo = null;
  let previewTimer = null;

  const cssEscape = value => String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");

  function buildSelector(el) {
    if (!el || el === document.body) return "body";
    if (el.id) return "#" + cssEscape(el.id);
    const parts = [];
    while (el && el.nodeType === 1 && el !== document.body && parts.length < 6) {
      let part = el.tagName.toLowerCase();
      if (el.classList.length) part += "." + [...el.classList].slice(0, 2).map(cssEscape).join(".");
      const parent = el.parentElement;
      if (parent) {
        const siblings = [...parent.children].filter(x => x.tagName === el.tagName);
        if (siblings.length > 1) part += ":nth-of-type(" + (siblings.indexOf(el) + 1) + ")";
      }
      parts.unshift(part);
      el = parent;
    }
    return parts.join(" > ");
  }

  function ensureStyle() {
    if (!styleNode || !styleNode.isConnected) {
      styleNode = document.getElementById(STYLE_ID) || document.createElement("style");
      styleNode.id = STYLE_ID;
      if (!styleNode.isConnected) document.documentElement.appendChild(styleNode);
    }
    return styleNode;
  }

  function setStatus(message) {
    document.getElementById(ROOT_ID)?.shadowRoot?.getElementById("status")?.replaceChildren(document.createTextNode(message));
  }

  function validateCss(css) {
    if (typeof css !== "string" || !css.trim()) return { ok: false, reason: "CSS is empty." };
    if (css.length > 100000) return { ok: false, reason: "CSS is too large (maximum 100 KB)." };
    const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const blocked = [
      { pattern: /@import\b/i, reason: "@import is blocked." },
      { pattern: /url\s*\(/i, reason: "url() is blocked to prevent unexpected external resource requests." },
      { pattern: /expression\s*\(/i, reason: "CSS expression() is not allowed." },
      { pattern: /-moz-binding\s*:/i, reason: "Legacy executable CSS bindings are not allowed." },
      { pattern: /(?:^|[;{])\s*behavior\s*:/i, reason: "Legacy behavior properties are not allowed." },
      { pattern: /javascript\s*:/i, reason: "JavaScript URLs are not allowed." },
      { pattern: /<\/style/i, reason: "A style-closing tag is not allowed." }
    ];
    for (const item of blocked) if (item.pattern.test(stripped)) return { ok: false, reason: item.reason };
    let depth = 0, quote = "", escaped = false;
    for (const ch of stripped) {
      if (quote) {
        if (escaped) escaped = false;
        else if (ch === "\\") escaped = true;
        else if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (ch === "{") depth++;
      if (ch === "}") { depth--; if (depth < 0) return { ok: false, reason: "CSS has an unmatched closing brace." }; }
    }
    if (quote) return { ok: false, reason: "CSS contains an unfinished quoted string." };
    if (depth !== 0) return { ok: false, reason: "CSS has unmatched braces." };
    return { ok: true, reason: "CSS passed safety checks." };
  }

  async function persist(css, enabled = true) {
    const data = await chrome.storage.local.get(storageKey);
    const all = data[storageKey] || {};
    styleEnabled = enabled;
    all[pageKey] = { css, enabled, title: document.title, updatedAt: Date.now() };
    await chrome.storage.local.set({ [storageKey]: all });
  }

  async function applyCss(css, options = {}) {
    const check = validateCss(css);
    if (!check.ok) { setStatus("CSS blocked: " + check.reason); return false; }
    if (options.track !== false && css !== appliedCss) {
      undoStack.push(appliedCss);
      if (undoStack.length > 30) undoStack.shift();
    }
    appliedCss = css || "";
    ensureStyle().textContent = appliedCss;
    await persist(appliedCss, true);
    return true;
  }

  async function restoreSavedStyle() {
    const data = await chrome.storage.local.get([storageKey, "siteThemeAssignments", "websiteThemes"]);
    const saved = data[storageKey]?.[pageKey];
    if (!saved) {
      const assignedId = data.siteThemeAssignments?.[location.origin];
      const assignedTheme = (data.websiteThemes || []).find(theme => theme.id === assignedId);
      if (assignedTheme?.css) { appliedCss = assignedTheme.css; styleEnabled = true; ensureStyle().textContent = assignedTheme.css; return; }
    }
    if (saved?.enabled !== false && saved?.css) {
      appliedCss = saved.css;
      styleEnabled = true;
      ensureStyle().textContent = saved.css;
    } else if (saved?.enabled === false) {
      appliedCss = saved.css || "";
      styleEnabled = false;
      ensureStyle().textContent = "";
    }
  }

  function restoreHover() {
    if (hoveredElement && hoveredElement.isConnected) hoveredElement.style.outline = hoveredOutline;
    hoveredElement = null;
    hoveredOutline = "";
  }

  const presets = {
    modern: { label: "Modern", bg: "#171b31", accent: "#8b5cf6", radius: 14, spacing: 12 },
    minimal: { label: "Minimal", bg: "#f4f6fb", accent: "#475569", radius: 7, spacing: 8 },
    soft: { label: "Soft", bg: "#202b3b", accent: "#38bdf8", radius: 20, spacing: 16 }
  };

  function presetCss(name, accent, radius, spacing) {
    const p = presets[name] || presets.modern;
    const a = accent || p.accent;
    const r = Number(radius ?? p.radius);
    const s = Number(spacing ?? p.spacing);
    // Deliberately style interface/navigation controls only; newspaper article text and images are untouched.
    return `/* NKK Website Design Studio — ${p.label} preset
   Safe scope: navigation and interface controls only.
   Original article text, images and page columns are not targeted. */
:is(nav,[role="navigation"],.navbar,.navigation,.toolbar) {
  background: ${p.bg} !important;
  border-color: ${a} !important;
  border-radius: ${r}px !important;
  padding: ${Math.max(4, Math.round(s / 2))}px !important;
  box-shadow: 0 8px 24px rgba(15,23,42,.12) !important;
}
:is(nav,[role="navigation"],.navbar,.navigation,.toolbar) :is(button,a,[role="button"],select) {
  border-radius: ${Math.max(5, r - 3)}px !important;
  border-color: ${a} !important;
  transition: background-color .18s ease, box-shadow .18s ease !important;
}
:is(nav,[role="navigation"],.navbar,.navigation,.toolbar) :is(button,[role="button"]) {
  padding: ${Math.max(6, Math.round(s * .7))}px ${s}px !important;
}
:is(nav,[role="navigation"],.navbar,.navigation,.toolbar) :is(button:hover,a:hover,[role="button"]:hover) {
  box-shadow: 0 0 0 2px color-mix(in srgb, ${a} 28%, transparent) !important;
}
:is(nav,[role="navigation"],.navbar,.navigation,.toolbar) :is(button[aria-current="page"],.active,[aria-selected="true"]) {
  outline: 2px solid ${a} !important;
  outline-offset: 1px !important;
}`;
  }

  function createPanel() {
    if (document.getElementById(ROOT_ID)) return;
    const host = document.createElement("div");
    host.id = ROOT_ID;
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;right:18px;top:18px";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        *{box-sizing:border-box}.panel{width:390px;max-height:calc(100vh - 36px);overflow:auto;background:#101426;color:#eef1ff;border:1px solid #343b5c;border-radius:18px;box-shadow:0 20px 70px #0008;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif}
        header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:linear-gradient(120deg,#25234b,#171d38);font-weight:700;position:sticky;top:0;z-index:2}
        .brand{display:flex;align-items:center;gap:9px}.mark{width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#a78bfa,#4f46e5);display:grid;place-items:center;font-weight:900}
        button{border:1px solid #343b5c;border-radius:10px;padding:9px 11px;background:#292f4c;color:#fff;cursor:pointer;font-weight:600}button.primary{background:linear-gradient(110deg,#8b5cf6,#4f46e5);border-color:#7c64e8}button:hover{filter:brightness(1.12)}
        main{padding:14px}p{margin:0 0 10px;color:#b8c0dc}.row{display:flex;gap:7px;margin:10px 0;flex-wrap:wrap}textarea{width:100%;min-height:125px;resize:vertical;border:1px solid #343b5c;border-radius:11px;background:#0b1020;color:#f5f6ff;padding:11px;font:12px/1.5 ui-monospace,Consolas,monospace;outline:none}textarea:focus,input:focus,select:focus{border-color:#9b83ff}
        .hint{font-size:11px;color:#929cbd;margin-top:8px}.close{background:transparent;font-size:18px;padding:2px 7px;border:0}.status{padding:8px 10px;border-radius:9px;background:#1b2340;color:#c8d2ff;margin:10px 0;min-height:34px;overflow-wrap:anywhere}
        .selected{font-size:11px;color:#c4b5fd;background:#201d3d;padding:8px;border-radius:8px;margin:8px 0;overflow-wrap:anywhere}.section{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#9da8c7;margin:14px 0 6px}
        .presets{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}.presets button{padding:10px 4px}.presets button.active{border-color:#a78bfa;background:#3b2c70;box-shadow:0 0 0 1px #a78bfa}.field{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin:10px 0}.field label{color:#c5cce2}.field output{font-size:11px;color:#c4b5fd;min-width:48px;text-align:right}.field input[type=range]{grid-column:1/-1;width:100%;accent-color:#9b83ff}.field input[type=color]{width:42px;height:30px;border:0;background:transparent}.safety{font-size:11px;color:#a7f3d0;background:#123329;border:1px solid #225944;border-radius:9px;padding:9px;margin:12px 0}.tabs{display:flex;gap:6px;border-bottom:1px solid #343b5c;padding-bottom:9px}.tabs button{flex:1}.tabs button.active{background:#49358a;border-color:#9b83ff}
        .hidden{display:none!important}.ai-prompt{min-height:150px;margin-top:8px}.ai-note{font-size:11px;color:#a7f3d0;margin:8px 0}
      </style>
      <section class="panel">
        <header><div class="brand"><span class="mark">N</span><span>NKK Website Design Studio <small style="display:block;color:#aab3d0;font-weight:400">Version 0.5 · AI-assisted workflow</small></span></div><button class="close" id="close" title="Close">×</button></header>
        <main>
          <p>Modernize website controls while keeping original page content intact.</p>
          <div class="tabs"><button class="active" data-tab="design">✦ Design</button><button data-tab="elements">⌖ Elements</button><button data-tab="css">{ } CSS</button></div>
          <section id="design">
            <div class="section">Design presets</div>
            <div class="presets"><button data-preset="modern" class="active">✧<br>Modern</button><button data-preset="minimal">▱<br>Minimal</button><button data-preset="soft">◌<br>Soft</button></div>
            <div class="section">Accent colour</div>
            <div class="field"><label for="accent">Choose accent</label><input id="accent" type="color" value="#8b5cf6"></div>
            <div class="field"><label for="radius">Corner radius</label><output id="radiusOut">14 px</output><input id="radius" type="range" min="4" max="24" value="14"></div>
            <div class="field"><label for="spacing">Toolbar spacing</label><output id="spacingOut">12 px</output><input id="spacing" type="range" min="4" max="24" value="12"></div>
            <div class="safety">✓ Content protection: presets target navigation and interface controls only. Newspaper text, images and article columns are not targeted.</div>
            <div class="row"><button class="primary" id="applyPreset">Apply design</button><button id="undoPreset">Undo</button><button id="toggleSavedStyle">Disable style</button><button id="resetPreset">Reset</button></div>
          </section>
          <section id="elements" class="hidden">
            <div class="section">Element picker</div>
            <p>Choose an element on the page. Its CSS selector will be added to the editor.</p>
            <button id="select">⌖ Select element on page</button>
            <div class="selected" id="selected">No element selected yet.</div>
          </section>
          <section id="cssPanel" class="hidden">
            <div class="section">Custom CSS editor</div>
            <textarea id="css" spellcheck="false" placeholder="/* Your custom CSS */\n.selector {\n  border-radius: 12px;\n}"></textarea>
            <div class="row"><button class="primary" id="applyCss">Apply CSS</button><button id="copy">Copy CSS</button></div>\n            <div class="section">AI design assistant</div>\n            <p>Prepare a design brief using this page and your selected element. ChatGPT will help write the CSS; you review it before applying.</p>\n            <button id="preparePrompt">✦ Prepare AI design prompt</button>\n            <textarea class="ai-prompt" id="promptOutput" placeholder="Your design prompt will appear here..." spellcheck="false"></textarea>\n            <div class="row"><button id="copyPrompt">Copy prompt</button><button class="primary" id="openChatGPT">Open ChatGPT</button></div>\n            <div class="ai-note">No API key or extra AI billing. Uses your normal signed-in ChatGPT session.</div>
          </section>
          <div class="status" id="status">Ready · Choose a preset to preview its settings.</div>
          <div class="hint">Changes are saved locally for this page. Reset removes this page's saved design.</div>
        </main>
      </section>`;
    document.documentElement.appendChild(host);

    const $ = id => shadow.getElementById(id);
    let selectedPreset = "modern";
    const controls = () => ({ accent: $("accent").value, radius: Number($("radius").value), spacing: Number($("spacing").value) });
    const updateOutputs = () => { $("radiusOut").textContent = $("radius").value + " px"; $("spacingOut").textContent = $("spacing").value + " px"; };
    const selectPreset = name => {
      selectedPreset = name;
      const p = presets[name];
      $("accent").value = p.accent;
      $("radius").value = p.radius;
      $("spacing").value = p.spacing;
      shadow.querySelectorAll("[data-preset]").forEach(b => b.classList.toggle("active", b.dataset.preset === name));
      updateOutputs();
    };
    shadow.querySelectorAll("[data-preset]").forEach(b => b.onclick = () => selectPreset(b.dataset.preset));
    shadow.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => {
      shadow.querySelectorAll("[data-tab]").forEach(x => x.classList.toggle("active", x === b));
      $("design").classList.toggle("hidden", b.dataset.tab !== "design");
      $("elements").classList.toggle("hidden", b.dataset.tab !== "elements");
      $("cssPanel").classList.toggle("hidden", b.dataset.tab !== "css");
    });
    $("radius").oninput = updateOutputs;
    $("spacing").oninput = updateOutputs;
    $("applyPreset").onclick = async () => {
      const css = presetCss(selectedPreset, ...Object.values(controls()));
      await applyCss(css);
      $("css").value = css;
      $("status").textContent = presets[selectedPreset].label + " design applied and saved for this page.";
    };
    $("undoPreset").onclick = async () => {
      if (!undoStack.length) { $("status").textContent = "Nothing to undo."; return; }
      appliedCss = undoStack.pop();
      ensureStyle().textContent = appliedCss;
      $("css").value = appliedCss;
      await persist(appliedCss, true);
      $("status").textContent = "Previous design restored.";
    };
    $("toggleSavedStyle").onclick = async () => {
      styleEnabled = !styleEnabled;
      ensureStyle().textContent = styleEnabled ? appliedCss : "";
      await persist(appliedCss, styleEnabled);
      $("toggleSavedStyle").textContent = styleEnabled ? "Disable style" : "Enable style";
      $("status").textContent = styleEnabled ? "Saved style enabled." : "Saved style disabled.";
    };
    $("resetPreset").onclick = async () => {
      ensureStyle().textContent = "";
      appliedCss = "";
      styleEnabled = true;
      $("toggleSavedStyle").textContent = "Disable style";
      $("css").value = "";
      const data = await chrome.storage.local.get(storageKey);
      const all = data[storageKey] || {};
      delete all[pageKey];
      await chrome.storage.local.set({ [storageKey]: all });
      $("status").textContent = "Saved design removed for this page.";
    };
    $("applyCss").onclick = async () => { await applyCss($("css").value); $("status").textContent = "Custom CSS applied and saved."; };
    $("preparePrompt").onclick = () => {
      const selected = selectedElementInfo || { selector: "No element selected. Suggest suitable navigation/interface selectors after inspecting the page structure.", tag: "not selected", classes: "not available" };
      const currentCss = $("css").value.trim() || "No custom CSS currently entered.";
      const prompt = [
        "Act as an expert front-end UI designer and CSS engineer.",
        "I want to modernize the interface of this existing website using CSS only.",
        "",
        "PAGE TITLE: " + document.title,
        "PAGE URL: " + location.href,
        "SELECTED ELEMENT: " + selected.tag,
        "SELECTED SELECTOR: " + selected.selector,
        "SELECTED CLASSES: " + selected.classes,
        "CURRENT CUSTOM CSS: " + currentCss,
        "",
        "DESIGN REQUIREMENTS:",
        "- Create a polished, modern, responsive design that fits the existing website.",
        "- Prefer improving navigation, toolbars, controls, spacing, borders, shadows and visual hierarchy.",
        "- Do not rewrite, hide, replace, translate or alter the original page text, article content, images, photographs, illustrations or editorial columns.",
        "- This is especially important for newspaper/e-paper pages: preserve every original Telugu headline, paragraph, image and column exactly.",
        "- Avoid broad selectors such as body *, article * or img that could damage the source content.",
        "- Scope CSS narrowly to the selected element and its interface controls.",
        "- Return only a clearly explained CSS code block, with comments and no JavaScript or HTML.",
        "- Do not claim you inspected the live page unless I provide a screenshot or its DOM details.",
        "",
        "Please propose a safe CSS improvement for the selected element. Explain briefly what it changes."
      ].join("\\n");
      $("promptOutput").value = prompt;
      $("status").textContent = "AI design prompt prepared. Copy it, then paste into ChatGPT.";
    };
    $("copyPrompt").onclick = async () => {
      const value = $("promptOutput").value;
      if (!value) { $("status").textContent = "Prepare the prompt first."; return; }
      try { await navigator.clipboard.writeText(value); $("status").textContent = "AI design prompt copied."; }
      catch { $("promptOutput").focus(); $("promptOutput").select(); $("status").textContent = "Prompt selected. Press Ctrl+C to copy."; }
    };
    $("openChatGPT").onclick = () => chrome.tabs.create({ url: "https://chatgpt.com/" });
    $("copy").onclick = async () => {
      try { await navigator.clipboard.writeText($("css").value); $("status").textContent = "CSS copied."; }
      catch { $("status").textContent = "Clipboard unavailable. Select and copy the CSS manually."; }
    };
    $("select").onclick = () => {
      selectorActive = !selectorActive;
      $("status").textContent = selectorActive ? "Move over an element, then click to select. Escape cancels." : "Selection cancelled.";
    };
    $("close").onclick = () => { selectorActive = false; restoreHover(); host.remove(); };
    $("css").value = appliedCss;
    restoreSavedStyle().then(() => { $("css").value = appliedCss; });
    updateOutputs();
  }

  document.addEventListener("pointerover", event => {
    if (!selectorActive || event.composedPath().some(node => node?.id === ROOT_ID)) return;
    if (hoveredElement !== event.target) {
      restoreHover();
      hoveredElement = event.target;
      hoveredOutline = hoveredElement.style.outline;
      hoveredElement.style.outline = "2px solid #8b5cf6";
    }
  }, true);

  document.addEventListener("click", event => {
    if (!selectorActive || event.composedPath().some(node => node?.id === ROOT_ID)) return;
    event.preventDefault();
    event.stopPropagation();
    const target = event.target;
    const selector = buildSelector(target);
    restoreHover();
    selectorActive = false;
    const root = document.getElementById(ROOT_ID)?.shadowRoot;
    const selected = root?.getElementById("selected");
    const textarea = root?.getElementById("css");
    if (textarea) {
      const block = selector + " {\n  /* Add your styles here */\n}";
      textarea.value += (textarea.value ? "\n\n" : "") + block;
    }
    if (selected) selected.textContent = target.tagName.toLowerCase() + (target.id ? "#" + target.id : "") + (target.classList?.length ? "." + [...target.classList].slice(0, 3).join(".") : "") + " · " + selector;
    const status = root?.getElementById("status");
    if (status) status.textContent = "Element selected. Edit its CSS in the CSS tab and click Apply CSS.";
  }, true);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && selectorActive) {
      selectorActive = false;
      restoreHover();
      setStatus("Element selection cancelled.");
    }
  }, true);

  chrome.runtime.onMessage.addListener(message => {
    if (message?.type === "NKK_OPEN_DESIGNER") createPanel();
    if (message?.type === "NKK_APPLY_THEME" && typeof message.css === "string") applyCss(message.css).then(ok => { if (ok) setStatus("Theme applied and saved for this page."); });
    if (message?.type === "NKK_PREVIEW_THEME" && typeof message.css === "string") {
      if (previewTimer) clearTimeout(previewTimer);
      ensureStyle().textContent = message.css;
      setStatus("Temporary theme preview. It will restore in 8 seconds.");
      previewTimer = setTimeout(() => { ensureStyle().textContent = styleEnabled ? appliedCss : ""; setStatus("Theme preview ended."); }, 8000);
    }
  });

  restoreSavedStyle();
})();