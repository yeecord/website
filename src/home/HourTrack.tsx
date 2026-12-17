"use client";

import clsx from "clsx";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { EASE_OUT } from "~/components/mdx/flow";

type Tone = "light" | "dark";

type Hour = {
  time: string;
  title: string;
  sentence: string;
  tone: Tone;
  demo: ReactNode;
};

type HourTrackProps = {
  label: string;
  hours: Hour[];
  nightTime: string;
  nightTargetId: string;
};

const tones: Record<
  Tone,
  {
    heading: string;
    body: string;
    time: string;
    railTrack: string;
    railFill: string;
    pillActive: string;
    pillIdle: string;
    divider: string;
  }
> = {
  light: {
    heading: "text-day-ink dark:text-white",
    body: "text-day-ink/75 dark:text-white/75",
    time: "text-day-time-light dark:text-day-time-dark",
    railTrack: "bg-day-ink/15 dark:bg-white/15",
    railFill: "bg-day-ink dark:bg-white",
    pillActive: "bg-day-ink/12 text-day-ink dark:bg-white/15 dark:text-white",
    pillIdle:
      "text-day-ink/55 hover:text-day-ink dark:text-white/55 dark:hover:text-white",
    divider: "bg-day-ink/20 dark:bg-white/20",
  },
  dark: {
    heading: "text-white",
    body: "text-white/75",
    time: "text-day-time-dark",
    railTrack: "bg-white/20",
    railFill: "bg-white",
    pillActive: "bg-white/18 text-white",
    pillIdle: "text-white/55 hover:text-white",
    divider: "bg-white/25",
  },
};

const digitRoll = {
  enter: (direction: number) => ({
    y: direction > 0 ? "100%" : "-100%",
    filter: "blur(4px)",
  }),
  center: {
    y: "0%",
    filter: "blur(0px)",
  },
  exit: (direction: number) => ({
    y: direction > 0 ? "-100%" : "100%",
    filter: "blur(4px)",
  }),
};

/* 寬螢幕把白天的五個管理時段鎖在同一個固定舞台內，捲動進度連續推進時間條與目前顯示的示範，
   避免高矮不一的卡片互疊露底；窄螢幕與減少動態模式則退回垂直章節，確保每個 h2 與示範都可直接閱讀 */
export function HourTrack({
  label,
  hours,
  nightTime,
  nightTargetId,
}: HourTrackProps) {
  const [active, setActive] = useState({ index: 0, direction: 1 });
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem)");
    let frame = 0;

    const update = () => {
      frame = 0;

      const track = trackRef.current;

      if (!track || !wide.matches || reduce) {
        return;
      }

      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - innerHeight);
      const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const index = Math.min(
        hours.length - 1,
        Math.floor(progress * hours.length),
      );

      setActive((now) => {
        if (now.index === index) {
          return now;
        }

        return { index, direction: Math.sign(index - now.index) };
      });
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
  }, [hours.length, reduce]);

  const current = hours[active.index] ?? hours[0];
  const palette = tones[current.tone];

  const jumpToHour = (index: number) => {
    const track = trackRef.current;

    if (!track) {
      return;
    }

    const scrollable = Math.max(0, track.offsetHeight - innerHeight);
    const trackTop = track.getBoundingClientRect().top + scrollY;
    const targetProgress = (index + 0.15) / hours.length;

    scrollTo({
      top: trackTop + scrollable * targetProgress,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const jumpToNight = () => {
    const target = document.getElementById(nightTargetId);

    if (!target) {
      return;
    }

    target.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div ref={trackRef} className="relative motion-safe:md:h-[400svh]">
      <div className="mx-auto w-full max-w-[1120px] px-4 md:px-6 motion-safe:md:sticky motion-safe:md:top-0 motion-safe:md:flex motion-safe:md:h-svh motion-safe:md:items-center motion-safe:md:py-16">
        <div className="flex w-full flex-col motion-safe:md:grid motion-safe:md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] motion-safe:md:grid-rows-[1fr_auto_auto_auto_1fr] motion-safe:md:items-center motion-safe:md:gap-x-12 lg:motion-safe:md:gap-x-16">
          <div
            aria-hidden
            className="hidden motion-safe:md:col-start-1 motion-safe:md:row-start-2 motion-safe:md:mb-3 motion-safe:md:block"
          >
            <p className="flex font-bold text-6xl tabular-nums tracking-tight md:text-7xl lg:text-8xl xl:text-[6.5rem]">
              {Array.from(current.time).map((char, i) => (
                <span key={i} className="relative inline-flex overflow-clip">
                  <AnimatePresence
                    initial={false}
                    mode="popLayout"
                    custom={active.direction}
                  >
                    <motion.span
                      key={char}
                      custom={active.direction}
                      variants={digitRoll}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { duration: 0.42, ease: EASE_OUT, delay: i * 0.03 }
                      }
                      className={clsx(
                        "transition-colors duration-250",
                        palette.heading,
                      )}
                    >
                      {char}
                    </motion.span>
                  </AnimatePresence>
                </span>
              ))}
            </p>
          </div>

          {hours.map(({ time, title, sentence, tone, demo }, i) => {
            const state =
              i === active.index
                ? "active"
                : i < active.index
                  ? "past"
                  : "future";

            return (
              <section
                key={time}
                className="grid grid-cols-1 gap-6 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-12 md:py-16 motion-safe:md:contents"
              >
                <header
                  data-state={state}
                  className="hour-panel hour-panel-copy flex flex-col gap-3 motion-safe:md:col-start-1 motion-safe:md:row-start-3 motion-safe:md:gap-4"
                >
                  <p
                    className={clsx(
                      "font-bold text-5xl tabular-nums tracking-tight sm:text-6xl motion-safe:md:hidden",
                      tones[tone].time,
                    )}
                  >
                    {time}
                  </p>
                  <h2
                    className={clsx(
                      "text-balance font-bold text-3xl leading-[1.12] tracking-tight [overflow-wrap:break-word] sm:text-4xl lg:text-5xl",
                      tones[tone].heading,
                    )}
                  >
                    {title}
                  </h2>
                  <p
                    className={clsx(
                      "max-w-md text-pretty text-base sm:text-lg lg:text-xl",
                      tones[tone].body,
                    )}
                  >
                    {sentence}
                  </p>
                </header>

                <div
                  data-state={state}
                  data-mobile-card
                  className="hour-panel hour-panel-demo min-w-0 rounded-xl shadow-2xl shadow-black/30 motion-safe:md:col-start-2 motion-safe:md:row-start-1 motion-safe:md:row-span-5 [&>*]:my-0"
                >
                  {demo}
                </div>
              </section>
            );
          })}

          <nav
            aria-label={label}
            className="hidden motion-safe:md:col-start-1 motion-safe:md:row-start-4 motion-safe:md:mt-7 motion-safe:md:flex motion-safe:md:flex-col motion-safe:md:gap-2.5"
          >
            <div className="flex items-center gap-1">
              {hours.map(({ time }, i) => (
                <button
                  key={time}
                  type="button"
                  aria-current={i === active.index ? "step" : undefined}
                  onClick={() => jumpToHour(i)}
                  className={clsx(
                    "cursor-pointer rounded-full px-3 py-1.5 font-semibold text-sm tabular-nums transition-[background-color,color,transform] duration-180 ease-out active:scale-[0.97]",
                    i === active.index ? palette.pillActive : palette.pillIdle,
                  )}
                >
                  {time.slice(0, 2)}
                </button>
              ))}
              <span
                aria-hidden
                className={clsx(
                  "mx-1 h-3.5 w-px transition-colors duration-250",
                  palette.divider,
                )}
              />
              <button
                type="button"
                onClick={jumpToNight}
                className={clsx(
                  "cursor-pointer rounded-full px-3 py-1.5 font-semibold text-sm tabular-nums transition-[background-color,color,transform] duration-180 ease-out active:scale-[0.97]",
                  palette.pillIdle,
                )}
              >
                {nightTime.slice(0, 2)}
              </button>
            </div>
            <div
              aria-hidden
              className={clsx(
                "h-0.5 w-full max-w-[240px] overflow-hidden rounded-full transition-colors duration-250",
                palette.railTrack,
              )}
            >
              <span
                ref={progressRef}
                style={{ transform: "scaleX(0)" }}
                className={clsx(
                  "block h-full w-full origin-left rounded-full transition-colors duration-250",
                  palette.railFill,
                )}
              />
            </div>
          </nav>
        </div>
      </div>
    </div>
  );
}
