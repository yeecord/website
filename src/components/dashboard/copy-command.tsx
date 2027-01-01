import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { commandName } from "~/components/mdx/command-name";
import type { Locale } from "~/i18n";
import type { Translate } from "~/i18n/translate";

/** A command to run in Discord: press it to copy, with the name Discord shows in the reader's language. */
export function CopyCommand({
  t,
  locale,
  name,
}: {
  t: Translate;
  locale: Locale;
  name: string;
}) {
  const [copied, setCopied] = useState(false);
  const display = commandName(name, locale);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timer = setTimeout(() => setCopied(false), 1500);

    return () => clearTimeout(timer);
  }, [copied]);

  const Icon = copied ? Check : Copy;

  return (
    <>
      <button
        type="button"
        aria-label={t("複製 {command}").replace("{command}", `/${name}`)}
        onClick={async () => {
          await navigator.clipboard.writeText(`/${name}`);
          setCopied(true);
        }}
        className="mx-0.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded bg-fd-secondary px-1.5 py-0.5 font-mono text-fd-secondary-foreground text-sm transition-colors duration-150 hover:bg-fd-accent focus-visible:outline-2 focus-visible:outline-fd-ring"
      >
        /{name}
        <Icon className="size-3.5" aria-hidden />
      </button>
      {display !== name && `（/${display}）`}
    </>
  );
}
