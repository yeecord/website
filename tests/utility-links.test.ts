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
    const utility = readFileSync(
      `dist/public${base}/utility/index.html`,
      "utf8",
    );
    const links = new Map<string, string>();

    for (const [, href, label] of overview.matchAll(
      /<a href="([^"]+)"><code\b[^>]*>(.*?)<\/code><\/a>/g,
    )) {
      links.set(label.replaceAll("<!-- -->", ""), decodeURIComponent(href));
    }

    for (const [command, id] of Object.entries(commands)) {
      strictEqual(links.get(command), `${base}/utility#${id}`, command);
      ok(utility.includes(` id="${id}"`), id);
    }
  });
}
