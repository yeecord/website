import { Shuffle } from "lucide-react";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";
import { cn } from "~/utils/cn";

const T = {
  "zh-tw": {
    anatomy: {
      alt: "第 1 回合的戰況卡，小龍和阿海各有 90 點血、0 格能量，赤尾鳶有兩層羽甲，準備俯衝小龍",
      parts: [
        "回合數",
        "名字和血量，每人 90 點",
        "能量，最多存 3 格",
        "赤尾鳶還有幾管血和幾層羽甲",
        "黃框寫赤尾鳶下一招、傷害和目標，下面一行是提示",
        "紅箭頭指著赤尾鳶要打的人",
      ],
    },
    order: {
      opening: "開場",
      pair: "之後每兩招一組",
      shuffled: "順序隨機",
      dive: "俯衝",
      wave: "拍浪",
      more: "一直輪下去",
    },
    cover: {
      title: "赤尾鳶預告「拍浪 100 → 小龍」",
      rows: [
        {
          who: "小龍自己按「擋下拍浪」",
          cover: 0,
          block: 50,
          taken: 50,
          result: "小龍扣 50 點",
        },
        {
          who: "阿海按「擋下拍浪」",
          cover: 35,
          block: 50,
          taken: 15,
          result: "阿海替小龍接下，只扣 15 點",
        },
      ],
      legend: { cover: "掩護減掉", block: "防禦擋掉", taken: "扣血" },
    },
  },
  "zh-cn": {
    anatomy: {
      alt: "第 1 回合的战况卡，小龙和阿海各有 90 点血、0 格能量，赤尾鸢有两层羽甲，准备俯冲小龙",
      parts: [
        "回合数",
        "名字和血量，每人 90 点",
        "能量，最多攒 3 格",
        "赤尾鸢还有几管血和几层羽甲",
        "黄框写赤尾鸢下一招、伤害和目标，下面一行是提示",
        "红箭头指着赤尾鸢要打的人",
      ],
    },
    order: {
      opening: "开场",
      pair: "之后每两招一组",
      shuffled: "顺序随机",
      dive: "俯冲",
      wave: "拍浪",
      more: "一直轮下去",
    },
    cover: {
      title: "赤尾鸢预告“拍浪 100 → 小龙”",
      rows: [
        {
          who: "小龙自己点“挡下拍浪”",
          cover: 0,
          block: 50,
          taken: 50,
          result: "小龙掉 50 点血",
        },
        {
          who: "阿海点“挡下拍浪”",
          cover: 35,
          block: 50,
          taken: 15,
          result: "阿海替小龙接下，只掉 15 点血",
        },
      ],
      legend: { cover: "掩护减掉", block: "防御挡掉", taken: "掉血" },
    },
  },
} satisfies Partial<Record<Locale, unknown>>;

/* 標號在 battle-opening.webp（1040×585）上的位置，跟 parts 的順序一樣 */
const MARKERS = [
  [50, 23],
  [24, 21],
  [10, 82],
  [59, 21],
  [94, 22],
  [35, 40],
];

/** The opening battle card with numbered markers on each part and a key below it. */
export function BattleCardAnatomy({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).anatomy;

  return (
    <figure className="not-prose my-6 flex flex-col gap-4">
      <div className="relative overflow-hidden rounded-xl border">
        <img
          src="/img/rpg/battle-opening.webp"
          alt={t.alt}
          width={1040}
          height={585}
          className="block h-auto w-full"
        />
        {MARKERS.map(([left, top], index) => (
          <span
            key={t.parts[index]}
            aria-hidden
            style={{ left: `${left}%`, top: `${top}%` }}
            className="-translate-x-1/2 -translate-y-1/2 absolute flex size-5 items-center justify-center rounded-full bg-white font-bold text-black text-xs shadow-md ring-2 ring-black/60 sm:size-7 sm:text-sm"
          >
            {index + 1}
          </span>
        ))}
      </div>
      <ol className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        {t.parts.map((part, index) => (
          <li key={part} className="flex gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-fd-foreground font-bold text-fd-background text-xs tabular-nums">
              {index + 1}
            </span>
            {part}
          </li>
        ))}
      </ol>
    </figure>
  );
}

function Move({ name, fixed }: { name: string; fixed?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-lg border px-3 py-1.5 font-medium text-sm",
        fixed ? "border-fd-primary bg-fd-primary/10" : "bg-fd-card",
      )}
    >
      {name}
    </span>
  );
}

/** The Kite always opens with a dive, then deals one dive and one wave per pair in a random order. */
export function KiteMoveOrder({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).order;

  return (
    <div className="not-prose my-6 flex flex-wrap items-end gap-3 text-sm">
      <div className="flex flex-col gap-1.5">
        <span className="text-fd-muted-foreground text-xs">{t.opening}</span>
        <Move name={t.dive} fixed />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="flex items-center gap-1 text-fd-muted-foreground text-xs">
          {t.pair}，{t.shuffled}
          <Shuffle aria-hidden className="size-3" />
        </span>
        <div className="flex flex-wrap gap-2">
          {[0, 1].map((pair) => (
            <div
              key={pair}
              className="flex gap-1.5 rounded-xl border border-dashed p-1.5"
            >
              <Move name={pair === 0 ? t.dive : t.wave} />
              <Move name={pair === 0 ? t.wave : t.dive} />
            </div>
          ))}
        </div>
      </div>
      <span className="pb-2 text-fd-muted-foreground text-xs">{t.more}</span>
    </div>
  );
}

/** How a 100-point wave aimed at one player lands, depending on who presses the guard button. */
export function CoverCompare({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).cover;

  return (
    <figure className="not-prose my-6 flex flex-col gap-4 rounded-xl border bg-fd-card p-4 text-sm">
      <figcaption className="font-semibold">{t.title}</figcaption>
      {t.rows.map((row) => (
        <div key={row.who} className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span>{row.who}</span>
            <span className="font-medium text-fd-foreground">{row.result}</span>
          </div>
          <div className="flex h-3 overflow-hidden rounded-full bg-fd-muted">
            {row.cover > 0 ? (
              <span
                style={{ width: `${row.cover}%` }}
                className="bg-sky-400/70"
              />
            ) : null}
            <span
              style={{ width: `${row.block}%` }}
              className="bg-fd-muted-foreground/40"
            />
            <span style={{ width: `${row.taken}%` }} className="bg-red-500" />
          </div>
        </div>
      ))}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-fd-muted-foreground text-xs">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-sky-400/70" />
          {t.legend.cover}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-fd-muted-foreground/40" />
          {t.legend.block}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-red-500" />
          {t.legend.taken}
        </span>
      </div>
    </figure>
  );
}
