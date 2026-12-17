"use client";

import clsx from "clsx";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { EASE_OUT } from "~/components/mdx/flow";

type Tone = "light" | "dark";

type Hour = { time: string; title: string; sentence: string; tone: Tone; demo: ReactNode };

const tones: Record<Tone, { heading: string; body: string; time: string }> = {
  light: {
    heading: "text-day-ink dark:text-white",
    body: "text-day-ink/75 dark:text-white/75",
    time: "text-day-time-light dark:text-day-time-dark",
  },
  dark: { heading: "text-white", body: "text-white/75", time: "text-day-time-dark" },
};

const roll = {
  enter: (direction: number) => ({ y: direction > 0 ? "100%" : "-100%", filter: "blur(6px)" }),
  center: { y: "0%", filter: "blur(0px)" },
  exit: (direction: number) => ({ y: direction > 0 ? "-100%" : "100%", filter: "blur(6px)" }),
};

/** How far each pinned card sits below the one before it, so the covered cards' top edges stay in sight. */
const STACK_STEP = 14;

/**
 * The dinosaur's day. On wide screens the demos pin and stack like a deck, each covered card shrinking
 * as the next slides over it, while a clock beside them rolls to the hour on top.
 */
export function HourTrack({ label, hours }: { label: string; hours: Hour[] }) {
  const [active, setActive] = useState({ index: 0, direction: 1 });
  const sections = useRef<(HTMLElement | null)[]>([]);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const wide = matchMedia("(min-width: 48rem)");
    let frame = 0;

    const update = () => {
      frame = 0;

      const tops = sections.current.map((section) => section?.getBoundingClientRect().top ?? Infinity);
      const index = Math.max(0, tops.findLastIndex((top) => top < innerHeight / 2));

      setActive((now) => (now.index === index ? now : { index, direction: Math.sign(index - now.index) }));

      /* 每張卡被後面幾張蓋過多少，加總起來決定它縮多小、暗多少 */
      const covered = tops.map((top) => Math.min(Math.max((innerHeight - top) / (innerHeight * 0.7), 0), 1));
      let depth = 0;

      for (let i = cards.current.length - 1; i >= 0; i--) {
        const card = cards.current[i];

        if (card) {
          const stacked = wide.matches && !reduce;

          card.style.transform = stacked ? `scale(${1 - 0.05 * Math.min(depth, 3)})` : "";
          card.style.filter = stacked && depth > 0 ? `brightness(${1 - 0.35 * Math.min(depth, 1)})` : "";
        }

        depth += covered[i] ?? 0;
      }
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
  }, [reduce]);

  const hour = hours[active.index];

  const jump = (i: number) => {
    const section = sections.current[i];

    if (!section) {
      return;
    }

    /* 固定住的卡片量不到原本的位置，改用它前面的錨點 */
    const anchor = section.previousElementSibling;

    if (!anchor) {
      return;
    }

    scrollTo({
      top: anchor.getBoundingClientRect().bottom + scrollY - Number.parseFloat(getComputedStyle(section).top),
      behavior: reduce ? "auto" : "smooth",
    });
  };

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-6">
      <div className="max-md:hidden">
        <div className="sticky top-0 flex h-svh flex-col justify-center gap-4">
          <p aria-hidden className="flex font-bold text-8xl tabular-nums tracking-tight lg:text-9xl">
            {Array.from(hour.time).map((char, i) => (
              <span key={i} className="relative inline-flex overflow-clip">
                <AnimatePresence initial={false} mode="popLayout" custom={active.direction}>
                  <motion.span
                    key={char}
                    custom={active.direction}
                    variants={roll}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={reduce ? { duration: 0 } : { duration: 0.55, ease: EASE_OUT, delay: i * 0.04 }}
                    className={tones[hour.tone].heading}
                  >
                    {char}
                  </motion.span>
                </AnimatePresence>
              </span>
            ))}
          </p>
          <div aria-hidden className="grid">
            {hours.map(({ time, title, sentence, tone }, i) => {
              const offset = Math.sign(i - active.index) * 12;

              return (
                <motion.div
                  key={time}
                  initial={false}
                  animate={
                    i === active.index
                      ? { opacity: 1, y: 0, filter: "blur(0px)" }
                      : { opacity: 0, y: offset, filter: "blur(4px)" }
                  }
                  transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE_OUT }}
                  className="col-start-1 row-start-1 flex flex-col gap-4"
                >
                  <p className={clsx("text-balance font-bold text-5xl tracking-tight [overflow-wrap:break-word]", tones[tone].heading)}>{title}</p>
                  <p className={clsx("max-w-md text-pretty text-xl", tones[tone].body)}>{sentence}</p>
                </motion.div>
              );
            })}
          </div>
          <nav aria-label={label} className="mt-6 flex gap-1.5">
            {hours.map(({ time }, i) => (
              <button
                key={time}
                type="button"
                aria-current={i === active.index ? "step" : undefined}
                onClick={() => jump(i)}
                className={clsx(
                  "rounded-full px-3 py-1.5 font-semibold text-sm tabular-nums transition-[background-color,color,scale] duration-200 ease-out active:scale-[0.96]",
                  i === active.index
                    ? clsx("bg-current/15", tones[hour.tone].heading)
                    : clsx("opacity-55 hover:opacity-90", tones[hour.tone].body),
                )}
              >
                {time.slice(0, 2)}
              </button>
            ))}
          </nav>
        </div>
      </div>
      <div className="md:pt-[30svh]">
        {hours.map(({ time, title, sentence, tone, demo }, i) => (
          <div key={time} className="contents">
            <div aria-hidden className="max-md:hidden" />
            <section
              ref={(el) => {
                sections.current[i] = el;
              }}
              style={{ "--pinned": `calc(max(5rem, 14svh) + ${i * STACK_STEP}px)` }}
              className="flex flex-col gap-10 pt-24 pb-48 max-md:min-h-[90svh] max-md:justify-center md:sticky md:top-(--pinned) md:mb-[55svh] md:py-0"
            >
              <header className="flex flex-col gap-4 md:sr-only">
                <p className={clsx("font-bold text-6xl tabular-nums tracking-tight sm:text-8xl", tones[tone].time)}>
                  {time}
                </p>
                <h2 className={clsx("text-balance font-bold text-3xl tracking-tight [overflow-wrap:break-word] sm:text-5xl", tones[tone].heading)}>
                  {title}
                </h2>
                <p className={clsx("max-w-md text-pretty text-lg sm:text-xl", tones[tone].body)}>{sentence}</p>
              </header>
              <div
                ref={(el) => {
                  cards.current[i] = el;
                }}
                data-station={i % 2 ? "left" : "right"}
                className="min-w-0 origin-top rounded-xl shadow-2xl shadow-black/30 [&>*]:my-0"
              >
                {demo}
              </div>
            </section>
          </div>
        ))}
      </div>
    </div>
  );
}
