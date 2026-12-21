import type { Locale } from "~/i18n";
import { SLASH_NAMES } from "./slash-names";

// Discord registers /auto-role, but the localization table uses auto-roles.
const ALIASES: Record<string, string> = { "auto-role": "auto-roles" };

function lookup(path: string, locale: Locale) {
  if (locale === "en") {
    return undefined;
  }

  const key = ALIASES[path] ?? path;

  return SLASH_NAMES[key]?.[locale];
}

/** How Discord shows a command in `locale`: "poll create" is "投票 發起投票" in zh-tw. */
export function commandName(path: string, locale: Locale) {
  const parts = path.split(" ");

  return parts
    .map(
      (part, index) =>
        lookup(parts.slice(0, index + 1).join(" "), locale) ?? part,
    )
    .join(" ");
}

/** An option's name in `locale`, looked up under its command first, then under each parent. */
export function optionName(command: string, option: string, locale: Locale) {
  const parts = command.split(" ");

  for (let length = parts.length; length > 0; length--) {
    const name = lookup(
      `${parts.slice(0, length).join(" ")} ${option}`,
      locale,
    );

    if (name) {
      return name;
    }
  }

  if (parts[0] === "poll" || parts[0] === "giveaway") {
    return lookup(`event ${option}`, locale) ?? option;
  }

  return option;
}
