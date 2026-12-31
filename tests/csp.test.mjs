import assert from "node:assert";
import { readFileSync, existsSync } from "node:fs";
const html = readFileSync("index.html", "utf8");
assert.ok(html.includes('<script src="theme.js"></script>'), "external pre-paint theme script");
const cssAt = html.indexOf("src/styles.css");
assert.ok(cssAt === -1 || html.indexOf("theme.js") < cssAt, "theme before paint");
assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")), "no inline script");
assert.ok(!/\son\w+=/.test(html), "no inline handlers");
assert.ok(!/<style[\s>]/.test(html), "no inline style block");
assert.ok(!/cdnjs|unpkg|cdn\.jsdelivr|fonts\.googleapis/.test(html), "no CDN script or font host");
assert.ok(existsSync("theme.js"), "theme.js exists");
const headers = readFileSync("_headers", "utf8");
assert.ok(headers.includes("script-src 'self' https://auth.productbyronee.me"), "CSP script-src");
assert.ok(!/script-src[^;]*unsafe-inline/.test(headers), "no unsafe-inline in script-src");
const css = readFileSync("src/styles.css", "utf8");
assert.ok(!/@import\s+url\(\s*['"]?https:/.test(css), "no external CSS import");
assert.ok(css.includes('data-theme="dark"') || css.includes("data-theme=\"dark\""), "dark theme styled");

console.log("frontdesk-agent-demo csp tests passed");
