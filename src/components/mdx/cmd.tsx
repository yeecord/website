import { asMarkdown } from "fumadocs-core/server";
import type { Locale } from "~/i18n";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { commandName } from "./command-name";

export function commandText(name: string, locale: Locale) {
  const display = commandName(name, locale);

  return display === name ? `\`/${name}\`` : `\`/${name}\`（\`/${display}\`）`;
}

export function createCmd(locale: Locale) {
  return function Cmd({ name }: { name: string }) {
    if (asMarkdown() === "search") {
      return commandText(name, locale);
    }

    const display = commandName(name, locale);

    if (display === name) {
      return <code>/{name}</code>;
    }

    const label =
      locale === "zh-cn" ? "在 Discord 中显示为" : "在 Discord 中顯示為";

    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <code className="cursor-help underline decoration-dotted" />
            }
          >
            /{name}
          </TooltipTrigger>
          <TooltipContent>
            {label}「/{display}」
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  };
}
