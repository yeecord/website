import Link from "fumadocs-core/link";
import { asMarkdown } from "fumadocs-core/server";
import { Bot, MapPin, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import type { Locale } from "~/i18n";
import { commandText } from "./cmd";
import { commandName } from "./command-name";

const labels = {
  "zh-tw": {
    you: "誰能用",
    bot: "機器龍需要",
    where: "可以用在",
    everyone: "任何成員",
    basic: "基本權限就夠",
    server: "伺服器",
    dm: "私訊",
    groupDm: "群組私訊",
    hint: "機器龍權限不足？看",
    hintLink: "權限說明",
    basicsUrl: "/zh-tw/docs/basics/#機器龍的權限怎麼改",
  },
  "zh-cn": {
    you: "谁能用",
    bot: "机器龙需要",
    where: "可以用在",
    everyone: "任何成员",
    basic: "基本权限就够",
    server: "服务器",
    dm: "私信",
    groupDm: "群组私信",
    hint: "机器龙权限不足？看",
    hintLink: "权限说明",
    basicsUrl: "/zh-cn/docs/basics/#机器龙的权限怎么改",
  },
};

function Row({
  icon,
  label,
  items,
}: {
  icon: ReactNode;
  label: string;
  items: string[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2.5">
      <span className="flex w-28 shrink-0 items-center gap-2 text-fd-muted-foreground [&_svg]:size-4">
        {icon}
        {label}
      </span>
      <span className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-md border px-2 py-0.5 text-xs text-fd-foreground"
          >
            {item}
          </span>
        ))}
      </span>
    </div>
  );
}

export function createCommandHeader(locale: Locale, slug?: string) {
  const t =
    locale in labels ? labels[locale as keyof typeof labels] : labels["zh-tw"];

  return function CommandHeader({
    name = slug,
    you = [],
    bot = [],
    anywhere,
  }: {
    name?: string;
    you?: string[];
    bot?: string[];
    anywhere?: boolean;
  }) {
    const people = you.length ? you : [t.everyone];
    const permissions = bot.length ? bot : [t.basic];
    const locations = anywhere ? [t.server, t.dm, t.groupDm] : [t.server];

    if (asMarkdown()) {
      return (
        <>
          {name && commandText(name, locale)}
          <ul>
            <li>
              {t.you}　{people.join("、")}
            </li>
            <li>
              {t.bot}　{permissions.join("、")}
            </li>
            <li>
              {t.where}　{locations.join("、")}
            </li>
          </ul>
          <p>
            {t.hint} <a href={t.basicsUrl}>{t.hintLink}</a>
          </p>
        </>
      );
    }

    const display = name ? commandName(name, locale) : undefined;

    return (
      <div className="not-prose my-4 divide-y rounded-xl border bg-fd-card text-sm">
        {name && display !== name ? (
          <div className="flex items-baseline gap-2.5 px-4 py-3">
            <code className="font-semibold text-base text-fd-foreground">
              /{name}
            </code>
            <span className="text-fd-muted-foreground">{display}</span>
          </div>
        ) : null}
        <Row icon={<UserRound />} label={t.you} items={people} />
        <Row icon={<Bot />} label={t.bot} items={permissions} />
        <Row icon={<MapPin />} label={t.where} items={locations} />
        <p className="px-4 py-2 text-xs text-fd-muted-foreground">
          {t.hint}{" "}
          <Link
            href={t.basicsUrl}
            className="text-fd-primary underline underline-offset-2 hover:text-fd-primary/80"
          >
            {t.hintLink}
          </Link>
        </p>
      </div>
    );
  };
}
