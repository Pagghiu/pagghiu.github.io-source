import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

const talks = path.resolve("public/SaneCppLibraries/talks");
let count = 0;
if (fs.existsSync(talks)) for (const entry of fs.readdirSync(talks, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const root = path.join(talks, entry.name);
  const manifestPath = path.join(root, "export-manifest.json");
  if (!fs.existsSync(manifestPath)) continue;
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (manifest.schema !== 1) throw new Error("Unsupported talk export: " + entry.name);
  for (const asset of manifest.files) {
    const filename = path.resolve(root, asset.file);
    if (!filename.startsWith(root + path.sep)) throw new Error("Invalid talk asset path");
    const bytes = fs.readFileSync(filename);
    if (bytes.subarray(0, 80).toString().startsWith("version https://git-lfs.github.com/spec/")) {
      throw new Error("Unresolved LFS pointer: " + filename + ". Run git lfs pull.");
    }
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (hash !== asset.sha256 || bytes.length !== asset.bytes) {
      throw new Error("Talk asset differs from its export: " + filename + ". Re-export the presentation.");
    }
    count++;
  }
}
console.log(`Verified ${count} public talk assets (resolved media and matching export hashes).`);
