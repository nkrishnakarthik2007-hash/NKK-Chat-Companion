(() => {
  if (window.__nkkCompanionLoaded) return;
  window.__nkkCompanionLoaded = true;

  const ROOT_ID = "nkk-companion-root";
  const STYLE_ID = "nkk-companion-user-style";
  const storageKey = "websiteStyles";
  const pageKey = location.origin + location.pathname;
  let styleNode = null;
  let appliedCss = "";
  let undoStack = [];
  let selectorActive = false;
  let hoveredElement = null;
  let hoveredOutline = "";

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

  async function persist(css, enabled = true) {
    const data = await chrome.storage.local.get(storageKey);
    const all = data[storageKey] || {};
    all[pageKey] = { css, enabled, title: document.title, updatedAt: Date.now() };
    await chrome.storage.local.set({ [storageKey]: all });
  }

  async function applyCss(css, options = {}) {
    if (options.track !== false && css !== appliedCss) {
      undoStack.push(appliedCss);
      if (undoStack.length > 30) undoStack.shift();
    }
    appliedCss = css || "";
    ensureStyle().textContent = appliedCss;
    await persist(appliedCss, true);
  }

  async function restoreSavedStyle() {
    const data = await chrome.storage.local.get(storageKey);
    const saved = data[storageKey]?.[pageKey];
    if (saved?.enabled !== false && saved?.css) {
      appliedCss = saved.css;
      ensureStyle().textContent = saved.css;
    }
  }

  function restoreHover() {
    if (hoveredElement && hoveredElement.isConnected) hoveredElement.style.outline = hoveredOutline;
    hoveredElement = null;
    hoveredOutline = "";
  }

  function createPanel() {
    if (document.getElementById(ROOT_ID)) return;
    const host = document.createElement("div");
    host.id = ROOT_ID;
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;right:18px;top:18px";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        *{box-sizing:border-box}.panel{width:370px;max-height:calc(100vh - 36px);overflow:auto;background:#101426;color:#eef1ff;border:1px solid #343b5c;border-radius:18px;box-shadow:0 20px 70px #0008;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif}
        header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:linear-gradient(120deg,#25234b,#171d38);font-weight:700;position:sticky;top:0}
        .brand{display:flex;align-items:center;gap:9px}.mark{width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#a78bfa,#4f46e5);display:grid;place-items:center;font-weight:900}
        button{border:1px solid #343b5c;border-radius:10px;padding:9px 11px;background:#292f4c;color:#fff;cursor:pointer;font-weight:600}button.primary{background:linear-gradient(110deg,#8b5cf6,#4f46e5);border-color:#7c64e8}button:hover{filter:brightness(1.12)}
        main{padding:14px}p{margin:0 0 10px;color:#b8c0dc}.row{display:flex;gap:7px;margin:10px 0;flex-wrap:wrap}textarea{width:100%;min-height:145px;resize:vertical;border:1px solid #343b5c;border-radius:11px;background:#0b1020;color:#f5f6ff;padding:11px;font:12px/1.5 ui-monospace,Consolas,monospace;outline:none}textarea:focus{border-color:#9b83ff}
        .hint{font-size:11px;color:#929cbd;margin-top:8px}.close{background:transparent;font-size:18px;padding:2px 7px;border:0}.status{padding:8px 10px;border-radius:9px;background:#1b2340;color:#c8d2ff;margin:10px 0;min-height:34px;overflow-wrap:anywhere}
        .selected{font-size:11px;color:#c4b5fd;background:#201d3d;padding:8px;border-radius:8px;margin:8px 0;overflow-wrap:anywhere}.section{font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#9da8c7;margin:14px 0 6px}
      </style>
      <section class="panel">
        <header><div class="brand"><span class="mark">N</span><span>NKK Web Designer <small style="display:block;color:#aab3d0;font-weight:400">Live page customization</small></span></div><button class="close" id="close" title="Close">×</button></header>
        <main>
          <p>Change the website around its original content. Your edits stay local to this browser.</p>
          <div class="section">CSS editor</div>
          <textarea id="css" spellcheck="false" placeholder="/* Select an element, then style it */\n.your-selector {\n  border-radius: 12px;\n}"></textarea>
          <div class="row"><button class="primary" id="apply">Apply</button><button id="undo">Undo</button><button id="reset">Reset saved style</button></div>
          <div class="row"><button id="select">⌖ Select element</button><button id="copy">Copy CSS</button><button id="toggle">Disable style</button></div>
          <div class="selected" id="selected">No element selected yet.</div>
          <div class="status" id="status">Ready · Select an element or paste CSS.</div>
          <div class="hint">Press Escape to cancel element selection. Reset removes the saved style for this page.</div>
        </main>
      </section>`;
    document.documentElement.appendChild(host);

    const $ = id => shadow.getElementById(id);
    $("css").value = appliedCss;
    $("apply").onclick = async () => { await applyCss($("css").value); $("status").textContent = "Changes applied and saved."; $("toggle").textContent = "Disable style"; };
    $("undo").onclick = async () => {
      if (!undoStack.length) { $("status").textContent = "Nothing to undo."; return; }
      appliedCss = undoStack.pop();
      $("css").value = appliedCss;
      ensureStyle().textContent = appliedCss;
      await persist(appliedCss, true);
      $("status").textContent = "Previous CSS restored.";
    };
    $("reset").onclick = async () => {
      ensureStyle().textContent = "";
      appliedCss = "";
      $("css").value = "";
      const data = await chrome.storage.local.get(storageKey);
      const all = data[storageKey] || {};
      delete all[pageKey];
      await chrome.storage.local.set({ [storageKey]: all });
      $("toggle").textContent = "Disable style";
      $("status").textContent = "Saved style removed for this page.";
    };
    $("select").onclick = () => {
      selectorActive = !selectorActive;
      $("status").textContent = selectorActive ? "Move over an element, then click to select. Escape cancels." : "Selection cancelled.";
    };
    $("copy").onclick = async () => {
      try { await navigator.clipboard.writeText($("css").value); $("status").textContent = "CSS copied."; }
      catch { $("status").textContent = "Clipboard unavailable. Select and copy the CSS manually."; }
    };
    $("toggle").onclick = async () => {
      const data = await chrome.storage.local.get(storageKey);
      const saved = data[storageKey]?.[pageKey];
      const currentlyEnabled = saved?.enabled !== false;
      const enabled = !currentlyEnabled;
      ensureStyle().textContent = enabled ? appliedCss : "";
      await persist(appliedCss, enabled);
      $("toggle").textContent = enabled ? "Disable style" : "Enable style";
      $("status").textContent = enabled ? "Saved style enabled." : "Saved style disabled.";
    };
    $("close").onclick = () => { selectorActive = false; restoreHover(); host.remove(); };
    restoreSavedStyle().then(() => { $("css").value = appliedCss; });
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
    const host = document.getElementById(ROOT_ID);
    const root = host?.shadowRoot;
    const textarea = root?.getElementById("css");
    const selected = root?.getElementById("selected");
    const status = root?.getElementById("status");
    if (textarea) {
      const block = selector + " {\n  /* Add your styles here */\n}";
      textarea.value += (textarea.value ? "\n\n" : "") + block;
      textarea.focus();
    }
    if (selected) selected.textContent = target.tagName.toLowerCase() + (target.id ? "#" + target.id : "") + (target.classList?.length ? "." + [...target.classList].slice(0, 3).join(".") : "") + " · " + selector;
    if (status) status.textContent = "Element selected. Edit the generated CSS rule and click Apply.";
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
  });

  restoreSavedStyle();
})();