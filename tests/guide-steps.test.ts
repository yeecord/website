import { ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const guides: Record<string, string[]> = JSON.parse(
  readFileSync("tests/fixtures/guide-steps.json", "utf8"),
);

for (const [path, steps] of Object.entries(guides)) {
  test(`installation and permissions in ${path}`, () => {
    const lines = readFileSync(`dist/public/${path}.md`, "utf8").split("\n");

    for (const step of steps) {
      ok(lines.includes(step), step);
    }
  });
}
