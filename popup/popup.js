const send = async message => chrome.runtime.sendMessage(message);
document.getElementById("designer").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !/^https?:/.test(tab.url || "")) return;
  try {
    await chrome.tabs.sendMessage(tab.id, { type: "NKK_OPEN_DESIGNER" });
  } catch {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content/content.js"] });
    await chrome.tabs.sendMessage(tab.id, { type: "NKK_OPEN_DESIGNER" });
  }
  window.close();
});
document.getElementById("dashboard").addEventListener("click", () => send({ type: "OPEN_DASHBOARD" }).then(() => window.close()));
document.getElementById("chatgpt").addEventListener("click", async () => {
  const tabs = await chrome.tabs.query({ url: ["https://chatgpt.com/*", "https://chat.openai.com/*"] });
  if (tabs[0]?.id) await chrome.tabs.update(tabs[0].id, { active: true });
  else await chrome.tabs.create({ url: "https://chatgpt.com/" });
  window.close();
});