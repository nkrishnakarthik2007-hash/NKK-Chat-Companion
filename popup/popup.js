const send = async message => chrome.runtime.sendMessage(message);
const repoRaw = "https://raw.githubusercontent.com/nkrishnakarthik2007-hash/NKK-Chat-Companion/main/manifest.json";
const repoZip = "https://github.com/nkrishnakarthik2007-hash/NKK-Chat-Companion/archive/refs/heads/main.zip";
const updaterUrl = "https://raw.githubusercontent.com/nkrishnakarthik2007-hash/NKK-Chat-Companion/main/tools/update-edge.ps1";
const status = document.getElementById("updateStatus");
const updateButton = document.getElementById("checkUpdates");
function compareVersions(a,b){
  const aa=String(a).split(".").map(Number),bb=String(b).split(".").map(Number);
  for(let i=0;i<Math.max(aa.length,bb.length);i++){const x=aa[i]||0,y=bb[i]||0;if(x>y)return 1;if(x<y)return -1;}
  return 0;
}
updateButton.addEventListener("click",async()=>{
  const installed=chrome.runtime.getManifest().version;
  status.textContent="Checking GitHub for the latest version…";
  updateButton.disabled=true;
  try{
    const response=await fetch(repoRaw,{cache:"no-store"});
    if(!response.ok)throw new Error("GitHub returned HTTP "+response.status);
    const remote=await response.json();
    if(!remote.version)throw new Error("The repository manifest has no version field.");
    const comparison=compareVersions(remote.version,installed);
    if(comparison>0){
      status.innerHTML="";
      const strong=document.createElement("strong");strong.textContent="Update available: v"+remote.version;
      const detail=document.createElement("span");detail.textContent=" Installed: v"+installed+". Download the ZIP and reload the unpacked extension.";
      const link=document.createElement("a");link.href=repoZip;link.textContent="Download latest ZIP";link.target="_blank";link.rel="noopener";
      const updater=document.createElement("a");updater.href=updaterUrl;updater.textContent="Download Edge updater (.ps1)";updater.target="_blank";updater.rel="noopener";
      status.append(strong,detail,document.createElement("br"),link,document.createTextNode(" · "),updater,document.createTextNode(" · Run updater, select your extension folder, then reload it in Edge."));
    }else if(comparison===0){status.textContent="You're up to date · v"+installed;}
    else{status.textContent="Your local build (v"+installed+") is newer than the repository manifest (v"+remote.version+").";}
  }catch(error){status.textContent="Could not check GitHub right now. Check your internet connection or open the repository manually.";}
  finally{updateButton.disabled=false;}
});
document.getElementById("designer").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !/^https?:/.test(tab.url || "")) { status.textContent="Open a normal website first; browser internal pages cannot be edited."; return; }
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
