import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const scenes: Record<string, string[]> = JSON.parse(
  readFileSync("tests/fixtures/adventure-demo.json", "utf8"),
);

for (const [locale, expected] of Object.entries(scenes)) {
  test(`Adventure demo and guide in ${locale}`, () => {
    const root = locale === "zh-tw" ? "" : `/${locale}`;
    const home = readFileSync(`dist/public${root}/index.html`, "utf8");
    const scene = home.match(
      /<section id="night-adventure"[^>]*>(.*?)<\/section>/s,
    );

    ok(scene);
    ok(scene[1].includes(`href="/${locale}/docs/commands/adventure"`));
    ok(home.includes(`href="/${locale}/docs/whats-new"`));

    const items = scene[1]
      .replaceAll("<!-- -->", "")
      .matchAll(/<(h2|p|a|button)\b[^>]*>(.*?)<\/\1>/gs);
    const text = Array.from(items, ([, , content]) =>
      content
        .replaceAll(/<[^>]+>/g, " ")
        .replaceAll(/\s+/g, " ")
        .trim(),
    );

    deepStrictEqual(text, expected);
  });
}
