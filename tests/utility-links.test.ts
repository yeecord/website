import { ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const shortcuts: Record<string, Record<string, string>> = JSON.parse(
  readFileSync("tests/fixtures/utility-links.json", "utf8"),
);

for (const [locale, commands] of Object.entries(shortcuts)) {
  test(`command shortcuts in ${locale}`, () => {
    const base = `/${locale}/docs/commands`;
    const overview = readFileSync(`dist/public${base}/index.html`, "utf8");
    const links = new Map<string, string>();

    for (const [, href, label] of overview.matchAll(
      /<a href="([^"]+)"><code\b[^>]*>(.*?)<\/code><\/a>/g,
    )) {
      links.set(label.replaceAll("<!-- -->", ""), decodeURIComponent(href));
    }

    const pages = new Map<string, string>();

    for (const [command, destination] of Object.entries(commands)) {
      strictEqual(links.get(command), `${base}/${destination}`, command);
      const [page, id] = destination.split("#");
      let html = pages.get(page);

      if (!html) {
        html = readFileSync(`dist/public${base}/${page}/index.html`, "utf8");
        pages.set(page, html);
      }
      if (id) {
        ok(html.includes(` id="${id}"`), destination);
      }
    }
  });
}
