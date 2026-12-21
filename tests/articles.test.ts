import { ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const anchors: Record<string, string[]> = JSON.parse(
  readFileSync("tests/fixtures/blog-anchors.json", "utf8"),
);

for (const [path, ids] of Object.entries(anchors)) {
  test(`links to old headings in ${path}`, () => {
    const html = readFileSync(`dist/public/${path}/index.html`, "utf8");

    for (const id of ids) {
      strictEqual(html.split(` id="${id}"`).length - 1, 1, id);
    }
  });
}

test("the article reserves space for ads in each language", () => {
  const slot = readFileSync("tests/fixtures/blog-ad.txt", "utf8").trim();

  for (const [locale, label] of Object.entries({
    "zh-tw": "廣告",
    "zh-cn": "广告",
    en: "Advertisement",
  })) {
    const html = readFileSync(
      `dist/public/${locale}/blog/discord-bot-troubleshooting/index.html`,
      "utf8",
    );

    ok(html.includes(slot.replace("廣告", label)), locale);
  }
});
