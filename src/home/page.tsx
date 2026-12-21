import Link from "fumadocs-core/link";
import { ArrowRight } from "lucide-react";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { ComponentType } from "react";
import {
  AutoChannelsDemo,
  GiveawayFlowDemo,
  PollFlowDemo,
  RoleMenuDemo,
} from "~/components/mdx/feature-flows";
import type { DemoProps } from "~/components/mdx/flow";
import { FormFlowDemo } from "~/components/mdx/form-flow";
import { Community } from "~/home/Community";
import { DayJourney } from "~/home/DayJourney";
import { Hero } from "~/home/Hero";
import { HourTrack } from "~/home/HourTrack";
import { NightChapter } from "~/home/NightChapter";
import { contentPath, type Locale } from "~/i18n";
import { type Phrase, translator } from "~/i18n/translate";
import { baseOptions } from "~/layout-config";

type HourSpec = {
  time: string;
  title: Phrase;
  sentence: Phrase;
  guide: string;
  tone: "light" | "dark";
  Demo: ComponentType<DemoProps>;
};

/* 白天的五個時段是伺服器管理功能，示範直接共用說明文件裡的互動元件 */
const dayHours: HourSpec[] = [
  {
    time: "07:00",
    title: "身分組",
    sentence: "自動發給新成員，或讓大家自己選",
    tone: "light",
    guide: "role-menu",
    Demo: RoleMenuDemo,
  },
  {
    time: "10:00",
    title: "表單",
    sentence: "讓管理員在私人討論串裡回覆每份表單",
    tone: "light",
    guide: "form",
    Demo: FormFlowDemo,
  },
  {
    time: "12:00",
    title: "抽獎",
    sentence: "選好獎品、名額和時間，讓機器龍準時開獎",
    tone: "light",
    guide: "giveaway",
    Demo: GiveawayFlowDemo,
  },
  {
    time: "15:00",
    title: "投票",
    sentence: "晚餐吃什麼？讓大家投票決定，最多列 18 個選項",
    tone: "light",
    guide: "poll",
    Demo: PollFlowDemo,
  },
  {
    time: "18:00",
    title: "動態語音頻道",
    sentence: "有人進大廳就開一間語音房，沒人時自動關閉",
    tone: "dark",
    guide: "auto-channels",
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
              {t("機器龍的一天")}
            </h2>
            <p className="max-w-xl text-pretty text-day-ink/75 text-lg sm:text-xl dark:text-white/75">
              {t(
                "早上有新朋友報到，晚上約好一起打遊戲，來看看這一天大家都用機器龍做了什麼",
              )}
            </p>
          </div>
          <HourTrack
            label={t("機器龍的一天")}
            hours={dayHours.map(
              ({ time, title, sentence, tone, guide, Demo }) => ({
                time,
                tone,
                title: t(title),
                sentence: t(sentence),
                guide: (
                  <Link
                    href={contentPath(locale, `/docs/commands/${guide}`)}
                    className="inline-flex min-h-10 w-fit items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    <span className="sr-only">{t(title)} </span>
                    {t("看使用教學")}{" "}
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                ),
                demo: <Demo locale={locale} time={time} />,
              }),
            )}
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
    </HomeLayout>
  );
}
