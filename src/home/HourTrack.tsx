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

/** The dinosaur's day, with a clock pinned beside the demos on wide screens that rolls to the hour in view. */
export function HourTrack({ hours }: { hours: Hour[] }) {
  const [active, setActive] = useState({ index: 0, direction: 1 });
  const sections = useRef<(HTMLElement | null)[]>([]);
  const reduce = useReducedMotion();

  useEffect(() => {
    const update = () => {
      const index = sections.current.findIndex(
        (section) => section && section.getBoundingClientRect().bottom > innerHeight / 2,
      );

      if (index >= 0) {
        setActive((now) => (now.index === index ? now : { index, direction: Math.sign(index - now.index) }));
      }
    };

    update();
    addEventListener("scroll", update, { passive: true });

    return () => removeEventListener("scroll", update);
  }, []);

  const hour = hours[active.index];

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-6">
      <div aria-hidden className="max-md:hidden">
        <div className="sticky top-0 flex h-svh flex-col justify-center gap-4">
          <p className="flex font-bold text-8xl tabular-nums tracking-tight lg:text-9xl">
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
          <div className="grid">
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
        </div>
      </div>
      <div>
        {hours.map(({ time, title, sentence, tone, demo }, i) => (
          <section
            key={time}
            ref={(el) => {
              sections.current[i] = el;
            }}
            className="flex min-h-[90svh] flex-col justify-center gap-10 pt-24 pb-48 md:min-h-svh md:py-36"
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
              data-station={i % 2 ? "left" : "right"}
              className="min-w-0 rounded-xl shadow-2xl shadow-black/30 [&>*]:my-0"
            >
              {demo}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
