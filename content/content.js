(() => {
  if (window.__nkkCompanionLoaded) return;
  window.__nkkCompanionLoaded = true;

  const ROOT_ID = "nkk-companion-root";
  let styleNode = null;
  let previousCss = "";
  let selectedElement = null;
  let selectorActive = false;

  const safeUrl = location.origin + location.pathname;
  const storageKey = "websiteStyles";

  function cssEscape(value) {
    return String(value).replace(/[^a-zA-Z0-9_-]/g, "\\$&");
  }

  function buildSelector(el) {
    if (!el || el === document.body) return "body";
    if (el.id) return "#" + cssEscape(el.id);
    const parts = [];
    while (el && el.nodeType === 1 && el !== document.body && parts.length < 5) {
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
    if (!styleNode) {
      styleNode = document.createElement("style");
      styleNode.id = "nkk-companion-user-style";
      document.documentElement.appendChild(styleNode);
    }
    return styleNode;
  }

  function applyCss(css) {
    ensureStyle().textContent = css || "";
    chrome.storage.local.get(storageKey, data => {
      const all = data[storageKey] || {};
      all[safeUrl] = { css: css || "", title: document.title, updatedAt: Date.now() };
      chrome.storage.local.set({ [storageKey]: all });
    });
  }

  function createPanel() {
    if (document.getElementById(ROOT_ID)) return;
    const host = document.createElement("div");
    host.id = ROOT_ID;
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;right:18px;top:18px";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
      <style>
        *{box-sizing:border-box} .panel{width:350px;background:#101426;color:#eef1ff;border:1px solid #343b5c;border-radius:18px;box-shadow:0 20px 70px #0008;font:13px/1.45 Inter,Segoe UI,Arial,sans-serif;overflow:hidden}
        header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:linear-gradient(120deg,#25234b,#171d38);font-weight:700}
        .brand{display:flex;align-items:center;gap:9px}.mark{width:28px;height:28px;border-radius:9px;background:linear-gradient(135deg,#a78bfa,#4f46e5);display:grid;place-items:center;font-weight:900}
        button{border:0;border-radius:10px;padding:9px 12px;background:#292f4c;color:#fff;cursor:pointer;font-weight:600}button.primary{background:linear-gradient(110deg,#8b5cf6,#4f46e5)}button:hover{filter:brightness(1.12)}
        main{padding:14px}p{margin:0 0 10px;color:#b8c0dc}.row{display:flex;gap:8px;margin:10px 0}textarea{width:100%;min-height:120px;resize:vertical;border:1px solid #343b5c;border-radius:11px;background:#0b1020;color:#f5f6ff;padding:11px;font:12px/1.5 ui-monospace,Consolas,monospace;outline:none}textarea:focus{border-color:#9b83ff}.hint{font-size:11px;color:#929cbd;margin-top:8px}.close{background:transparent;font-size:18px;padding:2px 7px}
        .status{padding:8px 10px;border-radius:9px;background:#1b2340;color:#c8d2ff;margin:10px 0;min-height:34px}
      </style>
      <section class="panel">
        <header><div class="brand"><span class="mark">N</span><span>NKK Web Designer</span></div><button class="close" id="close" title="Close">×</button></header>
        <main>
          <p>Customize this page with CSS. The original website content remains in place.</p>
          <textarea id="css" spellcheck="false" placeholder="/* Example: modernize the page header */\nheader { border-radius: 14px; }"></textarea>
          <div class="row"><button class="primary" id="apply">Apply changes</button><button id="undo">Undo</button><button id="reset">Reset</button></div>
          <div class="row"><button id="select">Select page element</button><button id="save">Save style</button></div>
          <div class="status" id="status">Ready · Changes apply only in this browser tab.</div>
          <div class="hint">Tip: Select an element to copy its CSS selector. AI-generated CSS can be pasted here.</div>
        </main>
      </section>`;
    document.documentElement.appendChild(host);

    const $ = id => shadow.getElementById(id);
    chrome.storage.local.get(storageKey, data => {
      const saved = data[storageKey]?.[safeUrl]?.css || "";
      $("css").value = saved;
      if (saved) { previousCss = saved; ensureStyle().textContent = saved; }
    });
    $("apply").onclick = () => { previousCss = styleNode?.textContent || ""; applyCss($("css").value); $("status").textContent = "Changes applied."; };
    $("undo").onclick = () => { $("css").value = previousCss; ensureStyle().textContent = previousCss; $("status").textContent = "Previous style restored."; };
    $("reset").onclick = () => { $("css").value = ""; ensureStyle().textContent = ""; $("status").textContent = "Preview cleared. Use Save style to update storage."; };
    $("save").onclick = () => { applyCss($("css").value); $("status").textContent = "Style saved for this page."; };
    $("select").onclick = () => { selectorActive = !selectorActive; $("status").textContent = selectorActive ? "Click an element on the page…" : "Selection cancelled."; };
    $("close").onclick = () => { host.remove(); window.__nkkCompanionLoaded = false; };
  }

  document.addEventListener("click", event => {
    if (!selectorActive || event.composedPath().some(node => node?.id === ROOT_ID)) return;
    event.preventDefault(); event.stopPropagation();
    selectedElement = event.target;
    const selector = buildSelector(selectedElement);
    const host = document.getElementById(ROOT_ID);
    const textarea = host?.shadowRoot?.getElementById("css");
    const status = host?.shadowRoot?.getElementById("status");
    if (textarea) textarea.value += (textarea.value ? "\n\n" : "") + selector + " {\n  /* add styles */\n}";
    if (status) status.textContent = "Selected: " + selector;
    selectorActive = false;
  }, true);

  chrome.runtime.onMessage.addListener(message => {
    if (message?.type === "NKK_OPEN_DESIGNER") createPanel();
  });

  chrome.storage.local.get(storageKey, data => {
    const saved = data[storageKey]?.[safeUrl]?.css;
    if (saved) { ensureStyle().textContent = saved; }
  });
})();