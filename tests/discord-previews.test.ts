import { ok, strictEqual } from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const fixtures = globSync("tests/fixtures/discord/*.json");

ok(fixtures.length > 0);

for (const fixture of fixtures) {
  const previews = JSON.parse(readFileSync(fixture, "utf8"));

  for (const [path, expected] of Object.entries(previews)) {
    test(path, () => {
      const preview = JSON.parse(
        readFileSync(`dist/public/${path}.embed.json`, "utf8"),
      );

      strictEqual(
        preview.component.components[0].components[0].content,
        expected,
      );
    });
  }
}
