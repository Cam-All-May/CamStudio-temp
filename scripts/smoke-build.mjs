import { existsSync, readFileSync } from "node:fs";
import { resolve, sep } from "node:path";

const root = resolve("dist");
const fail = (message) => {
  console.error(`[smoke:build] FAIL: ${message}`);
  process.exitCode = 1;
};
const requireFile = (path, label) => {
  if (!existsSync(resolve(root, path))) fail(`Missing ${label}: dist/${path}`);
};

requireFile("index.html", "application entry point");
requireFile("sw.js", "offline service worker");
requireFile("manifest.webmanifest", "PWA manifest");
requireFile("favicon.svg", "application favicon");

if (process.exitCode) process.exit(1);

const html = readFileSync(resolve(root, "index.html"), "utf8");
const refs = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map((match) => match[1]);
const localAssets = refs.filter((value) => value.startsWith("/assets/") || value.startsWith("assets/"));
if (!localAssets.some((value) => /\.js(?:\?|$)/.test(value))) fail("No built JavaScript entry asset is referenced by index.html.");
if (!localAssets.some((value) => /\.css(?:\?|$)/.test(value))) fail("No built CSS asset is referenced by index.html.");

for (const ref of localAssets) {
  const relative = ref.replace(/^\//, "").split("?")[0];
  const target = resolve(root, relative);
  if (!target.startsWith(root + sep) || !existsSync(target)) fail(`Broken built asset reference: ${ref}`);
}

const manifest = JSON.parse(readFileSync(resolve(root, "manifest.webmanifest"), "utf8"));
if (!manifest.name || !manifest.start_url || !Array.isArray(manifest.icons) || manifest.icons.length === 0) {
  fail("PWA manifest is missing required app identity or icon metadata.");
}

const worker = readFileSync(resolve(root, "sw.js"), "utf8");
if (!worker.includes("cam-studio-precache-")) fail("Offline worker cache namespace is missing.");

if (process.exitCode) process.exit(1);
console.log(`[smoke:build] PASS: entry, ${localAssets.length} referenced assets, manifest and offline worker.`);
