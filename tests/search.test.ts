import { deepStrictEqual, ok, strictEqual } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type {
  SearchResultRecord,
  SearchResultItem,
} from "fumadocs-core/search/client";
import { localeCodes } from "../src/i18n/locales";
import { searchIndexPath } from "../src/search-index";
import { searchItems } from "../src/search-results";

type Entry = Pick<SearchResultRecord, "url" | "type" | "content"> & {
  locale: string;
};

const examples: Entry[] = JSON.parse(
  readFileSync("tests/fixtures/search.json", "utf8"),
);

for (const locale of localeCodes) {
  test(`search index for ${locale}`, () => {
    const index: { docs: { docs: Record<string, Entry> } } = JSON.parse(
      readFileSync(`dist/public${searchIndexPath(locale)}`, "utf8"),
    );
    const entries = Object.values(index.docs.docs);

    ok(
      entries.every(
        (row) => row.locale === locale && row.url.startsWith(`/${locale}/`),
      ),
    );
    ok(
      entries.every((row) => !/<(?:Cmd|SlashCommand|Card)\b/.test(row.content)),
    );
    const commands = entries
      .filter((row) => row.content.startsWith("`/clear add`"))
      .map(({ locale, url, type, content }) => ({
        locale,
        url,
        type,
        content: content.match(/^`[^`]+`(?:（`[^`]+`）)?/)?.[0],
      }));

    strictEqual(commands.length, 1);
    deepStrictEqual(
      commands,
      examples.filter((row) => row.locale === locale),
    );
  });
}

function record(
  url: string,
  content: string,
  position?: number,
): SearchResultRecord {
  return {
    url,
    content,
    id: position === undefined ? url : `${url.split("#")[0]}#${position}`,
    type: position === undefined ? "page" : "text",
    hastContent: { type: "root", children: [] },
  };
}

const poll = record("/zh-tw/docs/commands/poll", "投票");
const archive = record("/zh-tw/blog/new-poll-command", "以前怎麼投票？");
const create = record(
  poll.url + "#發起投票",
  "`/poll create`（`/投票 發起投票`） 選班長",
  3,
);
const results = record(
  poll.url + "#匯出結果",
  "`/poll export`（`/投票 匯出`） 下載 CSV",
  12,
);

test("command suggestions keep their reading order and skip repeated mentions", () => {
  const mention = record(poll.url + "#其他用法", "也可以用 `/poll create`", 1);
  const items = [archive, poll, mention, results, create];

  for (const query of ["/poll", "/投票", "/po"]) {
    deepStrictEqual(
      searchItems({ query, items }).map((row) => row.id),
      [poll.id, create.id, results.id],
    );
  }
  for (const query of ["/POLL  export ", "/投票 匯出"]) {
    const [first, ...rest] = searchItems({ query, items });

    ok(first.type !== "table");
    strictEqual(first.url, results.url);
    deepStrictEqual(rest, [results]);
  }
});

test("a command in a table opens its section and keeps only the requested row", () => {
  const number = record(poll.url + "#抽選", "`/random number`", 3);
  const voice = record(poll.url + "#抽選", "`/random voice-channel`", 5);
  const table: SearchResultItem = {
    type: "table",
    id: number.id,
    columns: 2,
    rows: [number, voice],
  };
  const [page, match] = searchItems({
    query: "/random voice-channel",
    items: [poll, table],
  });

  ok(page.type !== "table");
  strictEqual(page.url, voice.url);
  deepStrictEqual(match, { ...table, id: voice.id, rows: [voice] });
});

test("an old command with arguments opens the migration guide", () => {
  const guide = record("/zh-tw/docs/whats-new", "改版指南");
  const legacy = record(guide.url + "#投票", "`&poll` 改用 `/poll create`", 8);
  const items = [archive, poll, create, guide, legacy];
  const [first] = searchItems({ query: "&poll 誰當班長 小明 小智", items });

  ok(first.type !== "table");
  strictEqual(first.url, legacy.url);
  deepStrictEqual(searchItems({ query: "&unknown", items }), []);
});

test("a full article title takes precedence and ordinary searches keep all pages", () => {
  const items = [archive, poll, create, results];

  deepStrictEqual(searchItems({ query: archive.content, items }), items);
  deepStrictEqual(searchItems({ query: "投票", items }), [
    poll,
    create,
    results,
    archive,
  ]);
});

test("questions containing a guide title find that guide before incidental mentions", () => {
  const setup = record("/zh-tw/docs", "安裝機器龍");
  const giveaway = record("/zh-tw/docs/commands/giveaway", "抽獎");
  const items = [
    setup,
    record(setup.url, "辦抽獎、發身分組", 1),
    giveaway,
    poll,
    results,
  ];

  for (const [query, expected] of [
    ["如何辦抽獎", giveaway.url],
    ["投票結果怎麼匯出", poll.url],
  ]) {
    const [first] = searchItems({ query, items });

    ok(first.type !== "table");
    strictEqual(first.url, expected);
  }
});

test("a heading or introduction leads readers to instructions before cross-references", () => {
  const guide = record("/zh-tw/docs/basics", "Discord 新手入門");
  const headings: SearchResultRecord = {
    ...record(guide.url + "#頻道權限", "頻道權限怎麼設？", 2),
    type: "heading",
  };
  const items = [
    archive,
    record(archive.url, "機器人權限和頻道權限", 0),
    poll,
    record(poll.url + "#設定", "請參考機器人權限和頻道權限的教學", 6),
    guide,
    record(guide.url, "先檢查機器人權限", 0),
    headings,
  ];

  for (const query of ["頻道權限", "機器人權限"]) {
    const result = searchItems({ query, items });

    strictEqual(result[0]?.id, guide.id);
    strictEqual(result.length, items.length);
  }
});
