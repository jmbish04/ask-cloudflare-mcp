// Stops a deploy that would publish a secrets file. On 2026-12-29 the live app served
// .dev.vars, because the Vite plugin copies it into its output and all of public/ was published.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const config = readFileSync("wrangler.jsonc", "utf8");
const dir = process.argv[2] ?? config.match(/"assets":\s*\{\s*"directory":\s*"([^"]+)"/)?.[1];
if (!dir) throw new Error("wrangler.jsonc has no assets.directory");

const files = readdirSync(dir, { recursive: true }).map(String);
const bad = files.filter((f) => /(^|\/)(\.dev\.vars|\.env|wrangler\.jsonc?)/.test(f));
if (!files.includes("index.html")) bad.push("index.html is missing");
if (bad.length) {
  console.error(`❌ ${join(dir)} is not safe to publish: ${bad.join(", ")}`);
  process.exit(1);
}
console.log(`✅ ${dir}: ${files.length} files, no secrets file`);
