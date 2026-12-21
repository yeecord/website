import { ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const guides: Record<string, string[]> = JSON.parse(
  readFileSync("tests/fixtures/guide-steps.json", "utf8"),
);

for (const [path, steps] of Object.entries(guides)) {
  test(`Guide instructions at ${path}`, () => {
    const guide = readFileSync(`dist/public/${path}.md`, "utf8").replaceAll(
      "](https://yeecord.com/",
      "](/",
    );

    for (const step of steps) {
      ok(guide.includes(step), step);
    }
  });
}
