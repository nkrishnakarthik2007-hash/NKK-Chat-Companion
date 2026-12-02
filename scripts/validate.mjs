import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const required = [
  manifest.action?.default_popup,
  manifest.options_page,
  manifest.background?.service_worker,
  ...(manifest.content_scripts || []).flatMap(item => item.js || []),
  "popup/popup.js",
  "dashboard/dashboard.js"
].filter(Boolean);
const missing = required.filter(file => !fs.existsSync(path.join(root, file)));
if (missing.length) {
  console.error("Missing referenced files:", missing.join(", "));
  process.exitCode = 1;
}
for (const file of ["background.js", "popup/popup.js", "content/content.js", "dashboard/dashboard.js"]) {
  try {
    new vm.Script(fs.readFileSync(path.join(root, file), "utf8"), { filename: file });
    console.log("PASS JavaScript:", file);
  } catch (error) {
    console.error("FAIL JavaScript:", file, error.message);
    process.exitCode = 1;
  }
}
console.log("Manifest version:", manifest.version);
console.log(missing.length ? "FAIL manifest references" : "PASS manifest references");
