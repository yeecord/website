"use client";

import { Play } from "lucide-react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "~/utils/cn";
import history from "./branch-history.json";

const formatter = new Intl.NumberFormat("zh-TW");
const months = history.months.map(([date, commits]) => ({
  date: String(date),
  commits: Number(commits),
  summary: `${monthLabel(String(date))}，${commits} 次 commit`,
}));
const peak = Math.max(...months.map(({ commits }) => commits));
const totals = [0];

for (const { commits } of months) {
  totals.push(totals[totals.length - 1] + commits);
}

const rpgMonths = new Set(
  history.milestones
    .filter(([, , kind]) => kind === "rpg" || kind === "dino")
    .map(([date]) => date),
);

function monthLabel(date: string) {
  const [year, month] = date.split("-");

  return `${year} 年 ${Number(month)} 月`;
}

export function BranchReplay() {
  const progress = useMotionValue(months.length);
  const [visible, setVisible] = useState(months.length);
  const date = months[Math.max(0, visible - 1)].date;
  const count = useTransform(progress, (value) => {
    const index = Math.min(Math.floor(value), months.length - 1);
    const commits = totals[index] + months[index].commits * (value - index);

    return formatter.format(Math.floor(commits));
  });

  useMotionValueEvent(progress, "change", (value) => {
    setVisible(Math.ceil(value));
  });

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finish = () => progress.jump(months.length);

    reduced.addEventListener("change", finish);
    return () => {
      reduced.removeEventListener("change", finish);
      progress.stop();
    };
  }, [progress]);

  function replay() {
    progress.jump(0);
    animate(progress, months.length, { duration: 13.8, ease: "linear" });
  }

  return (
    <figure className="not-prose @container my-6 rounded-2xl border bg-card px-3 py-4 text-sm text-card-foreground tabular-nums sm:p-6">
      <figcaption className="sr-only">
        新分支從 {history.split} 到 {monthLabel(months[months.length - 1].date)}
        的每月 commit 數和里程碑，共 {formatter.format(history.commits)} 次
        commit
      </figcaption>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs @xs:text-sm">
        <div aria-hidden="true">
          <time dateTime={date} className="text-muted-foreground">
            {monthLabel(date)}
          </time>
          <div className="flex items-baseline gap-1.5">
            <motion.span className="text-2xl font-semibold tracking-tight @xs:text-3xl">
              {count}
            </motion.span>
            次 commit
          </div>
        </div>
        <button
          type="button"
          onClick={replay}
          className="hidden min-h-11 items-center gap-1.5 rounded-xl border bg-background px-2 font-medium shadow-xs transition-transform duration-150 ease-discord-out hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-97 @xs:px-3 motion-safe:inline-flex"
        >
          <Play aria-hidden="true" className="size-4 fill-current" />
          重播這三年半
        </button>
      </div>
      <div className="mt-4 mb-12 flex h-28 items-end gap-px sm:gap-1">
        {months.map(({ date, commits, summary }, index) => (
          <div
            key={date}
            title={summary}
            className="relative flex h-full min-w-0 flex-1 items-end"
          >
            <span className="sr-only">{summary}</span>
            <div
              className="w-full overflow-hidden rounded-t-sm"
              style={{ height: `${(commits / peak) * 100}%` }}
            >
              <div
                className={cn(
                  "h-full rounded-t-sm",
                  rpgMonths.has(date) ? "bg-primary" : "bg-muted-foreground/70",
                  index < visible
                    ? "motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-discord-out"
                    : "motion-safe:translate-y-full",
                )}
              />
            </div>
            {(index === 0 || date.endsWith("-01")) && (
              <span
                aria-hidden="true"
                className="absolute top-full left-0 mt-2 text-xs text-muted-foreground"
              >
                {date.slice(0, 4)}
              </span>
            )}
          </div>
        ))}
      </div>
      <ol className="gap-x-6 sm:columns-2">
        {history.milestones.map(([month, label]) => (
          <li
            key={month}
            className={cn(
              "flex break-inside-avoid items-baseline gap-2 py-1 sm:gap-3",
              visible > 0 && month <= date
                ? "motion-safe:transition-[translate,opacity] motion-safe:duration-200 motion-safe:ease-discord-out"
                : "motion-safe:translate-y-1 motion-safe:opacity-0",
            )}
          >
            <time
              dateTime={month}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {month.replace("-", ".")}
            </time>
            <span
              className={cn(
                "text-balance",
                rpgMonths.has(month) &&
                  "font-medium text-[color-mix(in_oklab,var(--color-primary)_68%,black)] dark:text-primary",
              )}
            >
              {label}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
