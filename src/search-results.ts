import type {
  SearchResult,
  SearchResultItem,
  SearchResultRecord,
  SearchResultTable,
} from "fumadocs-core/search/client";

type PageMatches = {
  page: SearchResultRecord;
  items: SearchResultItem[];
};

function groupPages(items: SearchResultItem[]) {
  const pages: PageMatches[] = [];

  for (const item of items) {
    if (item.type === "page") {
      pages.push({ page: item, items: [] });
    } else {
      pages.at(-1)?.items.push(item);
    }
  }

  return pages;
}

// Fumadocs numbers the records within each page in reading order.
const byId = new Intl.Collator("en", { numeric: true });

type CommandRow = {
  record: SearchResultRecord;
  table?: SearchResultTable;
};

function commandRows(
  items: SearchResultItem[],
  command: string,
  prefix: boolean,
) {
  const legacy = command.startsWith("&");
  const rows = items.flatMap<CommandRow>((item) =>
    item.type === "table"
      ? item.rows.map((record) => ({ record, table: item }))
      : [{ record: item }],
  );

  function priority({ record, table }: CommandRow) {
    if (!record.url.includes("#")) {
      return 3;
    }

    if (legacy) {
      return table && !record.content.includes("`/") ? 1 : 0;
    }

    if (table) {
      return 1;
    }

    return record.content.startsWith("`/") ? 0 : 2;
  }

  rows.sort(
    (a, b) =>
      priority(a) - priority(b) || byId.compare(a.record.id, b.record.id),
  );

  const seen = new Set<string>();
  const matches: SearchResultItem[] = [];

  for (const { record, table } of rows) {
    for (const [, name] of record.content
      .toLowerCase()
      .matchAll(/`([/&][^`]+)`/g)) {
      if (
        prefix
          ? !name.startsWith(command)
          : name !== command && !name.startsWith(command + " ")
      ) {
        continue;
      }

      const key = legacy ? record.url : name;

      if (!seen.has(key)) {
        seen.add(key);
        matches.push(
          table ? { ...table, id: record.id, rows: [record] } : record,
        );
      }
      break;
    }
  }

  return matches;
}

function commandPage(
  { page, items }: PageMatches,
  command: string,
  prefix: boolean,
) {
  const legacy = command.startsWith("&");
  const guide = page.url.endsWith("/docs/whats-new");

  if (
    legacy
      ? !guide && !page.url.endsWith("/docs/faq")
      : !page.url.includes("/docs/commands/")
  ) {
    return;
  }

  const matched = commandRows(items, command, prefix);
  const first = matched[0];
  const section = first?.type === "table" ? first.rows[0] : first;
  const name = command.slice(1);
  const root =
    !legacy &&
    (page.url.endsWith(`/commands/${name}`) || page.content === name);

  if (!root && !section) {
    return;
  }

  return {
    page: { ...page, url: root ? page.url : section.url },
    items: matched,
    preferred: root || guide,
  };
}

function pageRank(
  { page, items }: PageMatches,
  term: string,
  commandId?: string,
) {
  const title = page.content.toLowerCase();

  if (title === term || page.id === commandId) {
    return 0;
  }

  if (title.includes(term) || (title && term.includes(title))) {
    return 1;
  }

  let rank = 5;

  for (const item of items) {
    const rows = item.type === "table" ? item.rows : [item];

    for (const row of rows) {
      if (!row.content.toLowerCase().includes(term)) {
        continue;
      }

      if (!page.url.includes("/docs")) {
        return 4;
      }

      if (row.type === "heading" || row.url === page.url) {
        return 2;
      }

      rank = 3;
    }
  }

  return rank;
}

export function searchItems({ query, items }: SearchResult) {
  const term = query.trim().toLowerCase().replace(/\s+/g, " ");
  const explicit = term.startsWith("/") || term.startsWith("&");
  const command = term.startsWith("&")
    ? term.split(" ")[0]
    : `/${term.replace(/^\//, "")}`;
  const pages = groupPages(items);

  function matches(prefix: boolean) {
    return pages.flatMap((page) => {
      const match = commandPage(page, command, prefix);

      return match ? [match] : [];
    });
  }

  const exact = matches(false);
  const primary = exact.find((match) => match.preferred) ?? exact[0];

  if (explicit && command.length > 1) {
    const commands = primary ? [primary] : matches(true);

    return commands.flatMap(({ page, items }) => [
      { ...page, breadcrumbs: undefined },
      ...items,
    ]);
  }

  const ranked = pages.map((group) => ({
    group,
    rank: pageRank(group, term, primary?.page.id),
  }));
  ranked.sort((a, b) => a.rank - b.rank);

  return ranked.flatMap(({ group }) => [group.page, ...group.items]);
}
