"use client";

import clsx from "clsx";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AdventureDemo } from "~/home/AdventureDemo";
import type { Locale } from "~/i18n";

type NightChapterProps = {
  id: string;
  locale: Locale;
  time: string;
  title: string;
  sentence: string;
  beatLabels: [string, string, string, string];
};

/* 夜晚的「鳶妖冒險」跳脫白天雙欄管理功能的節奏，寬螢幕固定在畫面中央並由捲動推進一整回合；
   窄螢幕與減少動態模式則不鎖定畫面，改以按鈕或自然捲動逐步檢視四個戰況節拍 */
export function NightChapter({
  id,
  locale,
  time,
  title,
  sentence,
  beatLabels,
}: NightChapterProps) {
  const [beat, setBeat] = useState(0);
  const trackRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem)");
    let frame = 0;

    const update = () => {
      frame = 0;

      const track = trackRef.current;

      if (!track || reduce) {
        return;
      }

      const rect = track.getBoundingClientRect();

      if (wide.matches) {
        const scrollable = Math.max(1, rect.height - innerHeight);
        const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);

        if (progressRef.current) {
          progressRef.current.style.transform = `scaleX(${progress})`;
        }

        const next = Math.min(
          beatLabels.length - 1,
          Math.floor(progress * beatLabels.length),
        );

        setBeat((now) => (now === next ? now : next));
        return;
      }

      /* 窄螢幕跟著戰鬥卡片本身推進節拍：卡片頂端從畫面 85% 捲到 25% 時播完一回合，播放時卡片一直在畫面裡 */
      const stageTop =
        stageRef.current?.getBoundingClientRect().top ?? rect.top;
      const mobileProgress = Math.min(
        Math.max((innerHeight * 0.85 - stageTop) / (innerHeight * 0.6), 0),
        1,
      );

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${mobileProgress})`;
      }

      const next = Math.min(
        beatLabels.length - 1,
        Math.floor(mobileProgress * beatLabels.length),
      );

      setBeat((now) => (now === next ? now : next));
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
    };
  }, [beatLabels.length, reduce]);

  const jumpToBeat = (index: number) => {
    const track = trackRef.current;
    const wide = matchMedia("(min-width: 48rem)");

    if (!track || !wide.matches || reduce) {
      setBeat(index);
      return;
    }

    const scrollable = Math.max(0, track.offsetHeight - innerHeight);
    const trackTop = track.getBoundingClientRect().top + scrollY;
    const targetProgress = (index + 0.15) / beatLabels.length;

    scrollTo({
      top: trackTop + scrollable * targetProgress,
      behavior: "smooth",
    });
  };

  const advance = () => {
    jumpToBeat((beat + 1) % beatLabels.length);
  };

  return (
    <section
      id={id}
      ref={trackRef}
      className="relative motion-safe:md:h-[260svh]"
    >
      <div className="mx-auto flex w-full max-w-[920px] flex-col items-center justify-center gap-6 px-4 py-16 text-center md:px-6 motion-safe:md:sticky motion-safe:md:top-0 motion-safe:md:h-svh motion-safe:md:gap-7 motion-safe:md:py-14">
        <header className="flex flex-col items-center gap-2.5 md:gap-3">
          <p className="font-bold text-5xl text-white/35 tabular-nums tracking-tight sm:text-6xl lg:text-7xl">
            {time}
          </p>
          <h2 className="text-balance font-bold text-3xl text-white tracking-tight sm:text-5xl">
            {title}
          </h2>
          <p className="max-w-xl text-pretty text-base text-white/75 sm:text-lg">
            {sentence}
          </p>
        </header>

        <div
          ref={stageRef}
          data-night-stage
          className="w-full max-w-[680px] rounded-xl text-left shadow-2xl shadow-black/50 [&>*]:my-0"
        >
          <AdventureDemo locale={locale} beat={beat} onAdvance={advance} />
        </div>

        <div className="flex w-full max-w-[680px] flex-col items-center gap-2.5">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {beatLabels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-current={index === beat ? "step" : undefined}
                onClick={() => jumpToBeat(index)}
                className={clsx(
                  "cursor-pointer rounded-full px-3 py-1 font-semibold text-xs transition-[background-color,color,transform] duration-180 ease-out active:scale-[0.97] sm:text-sm",
                  index === beat
                    ? "bg-white/18 text-white"
                    : "text-white/50 hover:text-white/85",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            aria-hidden
            className="h-0.5 w-full max-w-[260px] overflow-hidden rounded-full bg-white/15 motion-reduce:hidden"
          >
            <span
              ref={progressRef}
              style={{ transform: "scaleX(0)" }}
              className="block h-full w-full origin-left rounded-full bg-yee-crown"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
