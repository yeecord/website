import { ShieldAlert } from "lucide-react";
import {
  DiscordContainer,
  DiscordMessage,
  DiscordSurface,
} from "~/components/mdx/discord";
import { CheckboxMark, ChevronIcon } from "~/components/mdx/discord-icons";
import { PollMeter } from "~/components/mdx/poll-card";
import { contentPath, type Locale } from "~/i18n";
import { type Phrase, type Translate, translator } from "~/i18n/translate";

function RoleMenu({ t }: { t: Translate }) {
  return (
    <>
      <strong>{t("你常玩哪些遊戲？")}</strong>
      <div className="min-w-40 rounded-lg border border-discord-border bg-discord-popover text-sm">
        <div className="flex items-center justify-between rounded-lg bg-discord-input p-2 text-discord-subtle">
          {t("選擇身分組")}
          <ChevronIcon up className="size-4" />
        </div>
        {[t("Apex Legends"), t("VALORANT")].map((game, index) => (
          <div
            key={game}
            className="flex items-center justify-between gap-3 p-2 font-bold"
          >
            {game}
            <CheckboxMark checked={index === 0} />
          </div>
        ))}
      </div>
    </>
  );
}

function Tournament({ t }: { t: Translate }) {
  const dates = [
    { name: t("星期六"), votes: 12 },
    { name: t("星期日"), votes: 8 },
  ];
  const total = dates.reduce((sum, date) => sum + date.votes, 0);

  return (
    <DiscordContainer accent className="p-3 text-sm">
      <strong className="text-base">{t("公會賽哪天打？")}</strong>
      {dates.map(({ name, votes }) => (
        <div key={name}>
          <div className="flex justify-between gap-3">
            {name}
            <span className="text-discord-subtle">
              {t("{count} 票").replace("{count}", String(votes))}
            </span>
          </div>
          <span className="text-indigo-300">
            <PollMeter votes={votes} total={total} />
          </span>
        </div>
      ))}
    </DiscordContainer>
  );
}

function TrapWarning({ t }: { t: Translate }) {
  return (
    <DiscordContainer accent="var(--color-red-400)" className="p-3 text-sm">
      <span className="flex items-center gap-2 text-red-300">
        <ShieldAlert className="size-5" />
        {t("陷阱頻道")}
      </span>
      <strong className="text-base">{t("請勿在這裡發言")}</strong>
      <p>{t("非管理員在這個頻道發言，機器龍會立即封鎖該帳號。")}</p>
    </DiscordContainer>
  );
}

const cards: {
  title: Phrase;
  description: Phrase;
  Preview: typeof RoleMenu;
  links: [Phrase, string][];
}[] = [
  {
    title: "讓新成員自己選身分組",
    description:
      "新人加入時，先自動發給他基本身分組，再讓他從選單挑常玩的遊戲。有人進語音大廳就開房，最後一個人離開就自動關房。",
    Preview: RoleMenu,
    links: [
      ["身分組選單", "commands/role-menu"],
      ["自動發放身分組", "commands/auto-role"],
      ["動態語音頻道", "commands/auto-channels"],
      ["歡迎與道別訊息", "commands/member-notification"],
    ],
  },
  {
    title: "辦一場公會賽",
    description:
      "先投票選比賽日期，再用表單收各隊名單。賽後辦抽獎，還能指定加入伺服器多久才能參加。",
    Preview: Tournament,
    links: [
      ["投票", "commands/poll"],
      ["報名表單", "commands/form"],
      ["抽獎", "commands/giveaway"],
    ],
  },
  {
    title: "攔下廣告機器人",
    description:
      "設定陷阱頻道、過濾詐騙圖片。有人洗版時，管理員可以一次刪除多則訊息。你可以指定哪些人能在哪些頻道用這道指令。",
    Preview: TrapWarning,
    links: [
      ["防廣告設定", "commands/bot-fight"],
      ["大量刪除訊息", "commands/clear"],
      ["指令權限", "permissions"],
    ],
  },
];

export function Management({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {cards.map(({ title, description, Preview, links }) => (
        <article
          key={title}
          className="grid min-w-0 gap-x-6 lg:grid-rows-[auto_1fr] rounded-3xl border-2 border-day-ink bg-white px-3 pb-5 shadow-[0_4px_0_#d8decd] md:max-lg:grid-cols-2 md:max-lg:items-center"
        >
          <DiscordSurface className="min-h-60 px-3 py-5 lg:min-h-64">
            <DiscordMessage
              bot
              author={t("YEE 式機器龍")}
              appLabel={t("應用程式")}
            >
              <Preview t={t} />
            </DiscordMessage>
          </DiscordSurface>
          <div className="flex h-full flex-col px-2 md:max-lg:pt-6">
            <h3 className="text-pretty text-2xl font-bold leading-snug">
              {t(title)}
            </h3>
            <p className="mt-3 mb-4">{t(description)}</p>
            <div className="mt-auto flex flex-wrap gap-x-4 font-bold text-scene-forest">
              {links.map(([label, path]) => (
                <a
                  key={path}
                  className="inline-flex min-h-11 items-center underline"
                  href={contentPath(locale, `/docs/${path}`)}
                >
                  {t(label)}
                </a>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
