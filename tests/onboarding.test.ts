import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import { deepStrictEqual, ok } from "node:assert/strict";

function belowHeading(path: string) {
  const page = readFileSync("dist/public" + path + "/index.html", "utf8");
  const content = page.match(/<\/h1>(.*?)<\/main>/s);

  ok(content, path);

  return content[1].replaceAll("<!-- -->", "");
}

function text(markup: string) {
  return markup
    .replaceAll(/<[^>]+>/g, " ")
    .replaceAll(/\s+/g, " ")
    .trim();
}

function onboarding(site: string) {
  const home = belowHeading(site);
  const install = belowHeading(site + "/install");

  const demos = Array.from(
    home.matchAll(
      /<a [^>]*href="(\/[^"]+\/docs\/commands\/[^"]+)"[^>]*>(.*?)<\/a>/gs,
    ),
    ([, link, content]) => [link, text(content)],
  );
  const steps = Array.from(
    home.matchAll(/<button\b[^>]*>(\d+\. .*?)<\/button>/gs),
    ([, label]) => text(label),
  );
  const choices = Array.from(
    install.matchAll(/<(label|summary|button)\b[^>]*>(.*?)<\/\1>/gs),
    ([, , content]) => text(content),
  );
  const authorization = install
    .match(/href="(https:\/\/discord.com\/oauth2\/authorize\?[^"]+)"/)?.[1]
    .replaceAll("&amp;", "&");

  return { demos, steps, choices, authorization };
}

const sites: Record<string, ReturnType<typeof onboarding>> = JSON.parse(
  readFileSync("tests/fixtures/onboarding.json", "utf8"),
);

for (const [site, expected] of Object.entries(sites)) {
  test("Homepage demos and installation options at " + site + "/", () => {
    const actual = onboarding(site);

    deepStrictEqual(actual, expected);
    for (const [link] of actual.demos) {
      ok(existsSync("dist/public" + link + "/index.html"), link);
    }
  });
}

const instructions: Record<string, string[]> = JSON.parse(
  readFileSync("tests/fixtures/first-steps.json", "utf8"),
);

for (const [path, lines] of Object.entries(instructions)) {
  test("First steps at " + path, () => {
    const [page, hash] = path.split("#");
    const guide = readFileSync(`dist/public/${page}.md`, "utf8");

    if (hash) {
      const html = readFileSync(`dist/public/${page}/index.html`, "utf8");

      ok(html.includes(` id="${hash}"`), hash);
    }

    for (const line of lines) {
      ok(guide.includes(line), line);
    }
  });
}
