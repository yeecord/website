import { useStaticSearch } from "fumadocs-core/search/client";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogListItem,
  SearchDialogListTable,
  SearchDialogOverlay,
  type SharedProps,
  useSearch,
} from "fumadocs-ui/components/dialog/search";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { type ComponentProps, useEffect, useMemo, useRef } from "react";
import { toLocale } from "~/i18n/locales";
import { searchIndexPath } from "~/search-index";
import { searchItems } from "~/search-results";

const resultLimit = 60;

function ResultTable(props: ComponentProps<typeof SearchDialogListTable>) {
  const { table, onSelect } = props;

  if (!table.rows.some((row) => /`[&/]/.test(row.content))) {
    return <SearchDialogListTable {...props} />;
  }

  return (
    <div className="flex shrink-0 flex-col gap-1 ps-3 text-sm">
      {table.rows.map((row) => (
        <SearchDialogListItem
          key={row.id}
          item={row}
          table={table}
          className="grid-cols-1 gap-1 rounded-lg px-2.5 py-2 not-first:border-0 [&_.contents>div]:whitespace-normal [&_.contents>div]:line-clamp-none [&_code]:wrap-anywhere [&_.contents>div:first-child]:font-medium [&_.contents>div:not(:first-child)]:text-fd-muted-foreground"
          onClick={() => onSelect(row)}
        />
      ))}
    </div>
  );
}

function SearchContent() {
  const { data, error, isLoading, onSelect, open, search } = useSearch();
  const pending = useRef<string | null>(null);
  const result = useMemo(() => data && searchItems(data), [data]);

  useEffect(() => {
    if (!open || pending.current !== search || error) {
      pending.current = null;
      return;
    }

    if (!isLoading && data?.query === search) {
      pending.current = null;

      const first = result?.[0];

      if (first) {
        onSelect(first.type === "table" ? first.rows[0] : first);
      }
    }
  }, [open, search, isLoading, data, error, result, onSelect]);

  return (
    <SearchDialogContent
      onKeyDownCapture={(event) => {
        if (
          event.key !== "Enter" ||
          event.nativeEvent.isComposing ||
          event.keyCode === 229
        ) {
          return;
        }

        if (!(event.target instanceof HTMLInputElement)) {
          event.stopPropagation();
          return;
        }

        if (isLoading || error) {
          event.stopPropagation();
          event.preventDefault();
          pending.current = error ? null : search;
        }
      }}
    >
      <SearchDialogHeader>
        <SearchDialogIcon />
        <SearchDialogInput />
        <SearchDialogClose />
      </SearchDialogHeader>
      <SearchDialogList
        items={result}
        Table={ResultTable}
        className="[&_.contents>div]:whitespace-normal [&_.contents>div]:wrap-anywhere [&_code]:wrap-anywhere"
        inert={isLoading || Boolean(error)}
      />
    </SearchDialogContent>
  );
}

export default function DefaultSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const search = useStaticSearch({
    from: searchIndexPath(toLocale(locale)),
    locale,
    search: {
      limit: resultLimit,
      groupBy: { properties: ["page_id"], maxResult: resultLimit },
    },
  });

  return (
    <SearchDialog
      {...search}
      {...props}
      error={search.isLoading ? undefined : search.error}
    >
      <SearchDialogOverlay />
      <SearchContent />
    </SearchDialog>
  );
}
