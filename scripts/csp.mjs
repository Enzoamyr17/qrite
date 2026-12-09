// postbuild: write out/_headers (Netlify) with a strict per-page Content-Security-Policy.
// Next's static export inlines bootstrap scripts that SRI doesn't cover, so each page's CSP lists the
// sha256 of exactly the inline scripts in that page. External scripts are covered by 'self' (+ SRI).
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = "out";

const common = {
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "X-Frame-Options": "DENY",
};

function csp(hashes) {
  return [
    "default-src 'self'",
    `script-src 'self' ${hashes.map((h) => `'sha256-${h}'`).join(" ")}`,
    "style-src 'self' 'unsafe-inline'", // React style attributes; no user HTML is ever rendered
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function inlineScriptHashes(html) {
  const hashes = new Set();
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attrs) || !body) continue;
    hashes.add(createHash("sha256").update(body, "utf8").digest("base64"));
  }
  return [...hashes];
}

// Each page is reachable as /name and /name.html (Netlify pretty URLs); index as /.
function routes(file) {
  if (file === "index.html") return ["/", "/index.html"];
  const name = file.replace(/\.html$/, "");
  return [`/${name}`, `/${name}/`, `/${name}.html`];
}

const pages = readdirSync(OUT).filter((f) => f.endsWith(".html") && !["404.html", "_not-found.html"].includes(f));
let out = "/*\n" + Object.entries(common).map(([k, v]) => `  ${k}: ${v}`).join("\n") + "\n";
out += "\n/sw.js\n  Cache-Control: no-cache\n";
for (const file of pages) {
  const policy = csp(inlineScriptHashes(readFileSync(join(OUT, file), "utf8")));
  for (const r of routes(file)) out += `\n${r}\n  Content-Security-Policy: ${policy}\n`;
}
writeFileSync(join(OUT, "_headers"), out);
console.log(`csp: wrote ${OUT}/_headers for ${pages.join(", ")}`);
