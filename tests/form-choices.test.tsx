import {
  deepStrictEqual,
  notStrictEqual,
  ok,
  strictEqual,
} from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DiscordCheckbox,
  DiscordCheckboxGroup,
  DiscordRadioGroup,
} from "../src/components/mdx/discord-modal";

const options = [
  { label: "通過", value: "yes" },
  { label: "不通過", value: "no" },
];

test("a reviewer starts with no choice, and a full checklist keeps disabled items visible", () => {
  const html = renderToStaticMarkup(
    <>
      <DiscordRadioGroup
        label="結果"
        options={options}
        required
        onChange={() => undefined}
      />
      <DiscordCheckbox
        label="必填"
        value="required"
        checked
        onChange={() => undefined}
      />
      <DiscordCheckboxGroup
        options={[
          { label: "早上", value: "am" },
          { label: "下午", value: "pm" },
        ]}
        values={["am"]}
        max={1}
        onChange={() => undefined}
      />
    </>,
  );
  const controls =
    html.match(/<(?:input\b|div role="radiogroup")[^>]*>/g) ?? [];
  const rendered = controls
    .join("\n")
    .replaceAll(/ class="[^"]*"/g, "")
    .replaceAll(/ name="[^"]+"/g, ' name="{group}"');

  strictEqual(
    rendered,
    readFileSync("tests/fixtures/form-choices.txt", "utf8").trim(),
  );
});

test("radios share a name only with the other choices in their group", () => {
  const html = renderToStaticMarkup(
    <>
      <DiscordRadioGroup
        label="第一題"
        options={options}
        onChange={() => undefined}
      />
      <DiscordRadioGroup
        label="第二題"
        options={options}
        onChange={() => undefined}
      />
    </>,
  );
  const names = Array.from(
    html.matchAll(/<input\b[^>]* name="([^"]+)"/g),
    ([, name]) => name,
  );

  ok(names[0] && names[2]);
  notStrictEqual(names[0], names[2]);
  deepStrictEqual(names, [names[0], names[0], names[2], names[2]]);
});
