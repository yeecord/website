import { deepStrictEqual, ok } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

interface Example {
  label: string;
  buttons: string[];
  text: string[];
}

const loading = readFileSync("tests/fixtures/demo-loading.txt", "utf8").trim();

const examples: Record<string, Record<string, Example>> = JSON.parse(
  readFileSync("tests/fixtures/member-demos.json", "utf8"),
);

function checkDemo(path: string, expected: Example) {
  const source = readFileSync(path, "utf8").replaceAll("<!-- -->", "");
  const start = source.indexOf(loading.replace("{label}", expected.label));
  const end = source.indexOf("</fieldset>", start);

  ok(start >= 0 && end > start, expected.label);

  const demo = source.slice(start, end);
  const buttons = Array.from(
    demo.matchAll(/<button\b[^>]*>(.*?)<\/button>/gs),
    ([, content]) =>
      content
        .replaceAll(/<img\b[^>]*\balt="([^"]*)"[^>]*>/g, "$1")
        .replaceAll(/<[^>]+>/g, "")
        .replaceAll(/\s+/g, " ")
        .trim(),
  );

  deepStrictEqual(buttons, expected.buttons);
  for (const text of expected.text) {
    ok(demo.includes(text), text);
  }
}

for (const [locale, demos] of Object.entries(examples)) {
  const root = locale === "zh-tw" ? "" : "/" + locale;

  for (const [command, expected] of Object.entries(demos)) {
    test(
      locale + " " + command + " controls on the home page and in the guide",
      () => {
        checkDemo("dist/public" + root + "/index.html", expected);
        checkDemo(
          "dist/public/" + locale + "/docs/commands/" + command + "/index.html",
          expected,
        );
      },
    );
  }
}

const formDemos: Record<string, (Example & { home?: boolean })[]> = JSON.parse(
  readFileSync("tests/fixtures/form-demos.json", "utf8"),
);

for (const [locale, demos] of Object.entries(formDemos)) {
  for (const expected of demos) {
    test(locale + " " + expected.label, () => {
      if (expected.home) {
        const root = locale === "zh-tw" ? "" : "/" + locale;

        checkDemo("dist/public" + root + "/index.html", expected);
      }
      checkDemo(
        "dist/public/" + locale + "/docs/commands/form/index.html",
        expected,
      );
    });
  }
}
