const DEFAULTS = {
  settings: { theme: "dark", accent: "#8b5cf6", autoCapture: false },
  profiles: [
    { id: "learnmitra", name: "LearnMitra", instruction: "Explain in simple, connected English. Define unfamiliar terms first, use practical examples, and keep the explanation respectful and adult." },
    { id: "programming", name: "Programming", instruction: "Act as a patient senior software engineer. Explain the goal, show clean working code, describe important decisions, and include verification steps." },
    { id: "english", name: "English", instruction: "Help me improve practical spoken and written English. Use natural everyday English and gently explain useful corrections." }
  ],
  projects: [],
  chatMeta: {},
  websiteStyles: {},
  handoffs: []
};

chrome.runtime.onInstalled.addListener(async () => {
  const current = await chrome.storage.local.get(Object.keys(DEFAULTS));
  const missing = {};
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (current[key] === undefined) missing[key] = value;
  }
  if (Object.keys(missing).length) await chrome.storage.local.set(missing);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    if (message?.type === "OPEN_DASHBOARD") {
      await chrome.tabs.create({ url: chrome.runtime.getURL("dashboard/index.html") });
      sendResponse({ ok: true });
    } else if (message?.type === "GET_PAGE_INFO") {
      sendResponse({ ok: true, page: { title: sender.tab?.title || "", url: sender.tab?.url || "" } });
    } else {
      sendResponse({ ok: false, error: "Unknown message" });
    }
  })();
  return true;
});