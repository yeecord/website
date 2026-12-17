import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { ComponentType } from "react";
import Footer from "~/components/Footer";
import {
  AutoChannelsDemo,
  GiveawayFlowDemo,
  PollFlowDemo,
  RoleMenuDemo,
} from "~/components/mdx/feature-flows";
import { FormFlowDemo } from "~/components/mdx/form-flow";
import { footer } from "~/config";
import { Community } from "~/home/Community";
import { DayJourney } from "~/home/DayJourney";
import { Hero } from "~/home/Hero";
import { HourTrack } from "~/home/HourTrack";
import { NightChapter } from "~/home/NightChapter";
import type { Locale } from "~/i18n";
import { type Phrase, translator } from "~/i18n/translate";
import { baseOptions } from "~/layout-config";

type HourSpec = {
  time: string;
  title: Phrase;
  sentence: Phrase;
  tone: "light" | "dark";
  Demo: ComponentType<{ locale: Locale }>;
};

/* 白天的五個時段是伺服器管理功能，示範直接共用說明文件裡的互動元件 */
const dayHours: HourSpec[] = [
  {
    time: "07:00",
    title: "身分組",
    sentence: "新成員進來自動發，或讓成員自己按按鈕領。",
    tone: "light",
    Demo: RoleMenuDemo,
  },
  {
    time: "10:00",
    title: "表單",
    sentence: "成員按一顆按鈕，就能私下找管理員，結案後自動封存。",
    tone: "light",
    Demo: FormFlowDemo,
  },
  {
    time: "12:00",
    title: "抽獎",
    sentence: "辦抽獎，一條指令的事",
    tone: "light",
    Demo: GiveawayFlowDemo,
  },
  {
    time: "15:00",
    title: "投票",
    sentence: "最多 18 個選項，可以匿名，結果能匯出",
    tone: "light",
    Demo: PollFlowDemo,
  },
  {
    time: "18:00",
    title: "動態語音頻道",
    sentence: "有人進語音就開一間專屬房間，人走了自動收。",
    tone: "dark",
    Demo: AutoChannelsDemo,
  },
];

const NIGHT_CHAPTER_ID = "night-adventure";
const NIGHT_TIME = "21:00";

export function HomePage({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <HomeLayout {...baseOptions(locale)}>
      <main className="overflow-x-clip">
        <Hero locale={locale} />
        <DayJourney label={t("機器龍的一天")}>
          <div
            data-dawn-opener
            className="mx-auto flex min-h-[45svh] w-full max-w-[1120px] flex-col justify-end gap-3 px-4 pt-24 pb-8 md:min-h-[55svh] md:px-6 md:pt-32 md:pb-14"
          >
            <h2 className="font-bold text-4xl text-day-ink tracking-tight sm:text-6xl dark:text-white">
              {t("進來參觀一下")}
            </h2>
            <p className="max-w-xl text-pretty text-day-ink/75 text-lg sm:text-xl dark:text-white/75">
              {t(
                "用指令打開歡迎訊息、身分組或抽獎的設定卡，再選項目、填資料，不用記一串參數",
              )}
            </p>
          </div>
          <HourTrack
            label={t("機器龍的一天")}
            hours={dayHours.map(({ time, title, sentence, tone, Demo }) => ({
              time,
              tone,
              title: t(title),
              sentence: t(sentence),
              demo: <Demo locale={locale} />,
            }))}
            nightTime={NIGHT_TIME}
            nightTargetId={NIGHT_CHAPTER_ID}
          />
          <NightChapter
            id={NIGHT_CHAPTER_ID}
            locale={locale}
            time={NIGHT_TIME}
            title={t("鳶妖冒險")}
            sentence={t(
              "大家都上線了，輸入 /冒險 出海。一個人迎擊鳶妖的俯衝，兩個人一起拆牠的羽甲。",
            )}
            beatLabels={[
              t("兩人一起破甲"),
              t("小龍已出招"),
              t("雙人破甲！"),
              t("羽甲剩 1 層！"),
            ]}
          />
          <Community locale={locale} />
        </DayJourney>
      </main>
      <Footer categories={footer(locale)} brand={t("YEE 式機器龍")} />
    </HomeLayout>
  );
}
