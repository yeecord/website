import { ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

interface Guide {
  preview: string;
  samples: string[];
}

const guides: Record<string, Guide> = JSON.parse(
  readFileSync(
    new URL("./fixtures/command-guides.json", import.meta.url),
    "utf8",
  ),
);

for (const [path, expected] of Object.entries(guides)) {
  test(`Command examples at ${path}`, () => {
    const page = readFileSync(`dist/public/${path}/index.html`, "utf8");
    const article = page.match(/<\/h1>(.*?)<\/main>/s);

    ok(article, path);

    const text = article[1]
      .replaceAll("<!-- -->", "")
      .replaceAll(/<[^>]+>/g, " ")
      .replaceAll(/\s+/g, " ");

    for (const sample of expected.samples) {
      ok(text.includes(sample), sample);
    }
  });

  test(`Discord preview for ${path}`, () => {
    const { component } = JSON.parse(
      readFileSync(`dist/public/${path}.embed.json`, "utf8"),
    );

    strictEqual(
      component.components[0].components[0].content,
      expected.preview,
    );
  });
}
