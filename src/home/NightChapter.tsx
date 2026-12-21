"use client";

import clsx from "clsx";
import Link from "fumadocs-core/link";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AdventureDemo, adventureSteps } from "~/home/AdventureDemo";
import { contentPath, type Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

type NightChapterProps = {
  id: string;
  locale: Locale;
  time: string;
  title: string;
  sentence: string;
};

export function NightChapter({
  id,
  locale,
  time,
  title,
  sentence,
}: NightChapterProps) {
  const [beat, setBeat] = useState(0);
  const [pinned, setPinned] = useState(false);
  const t = translator(locale);
  const beatLabels = adventureSteps(locale);
  const trackRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    const wide = matchMedia("(min-width: 48rem)");
    const measure = () => {
      setPinned(!reduce && wide.matches && panel.offsetHeight <= innerHeight);
    };
    const observer = new ResizeObserver(measure);

    observer.observe(panel);
    addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      removeEventListener("resize", measure);
    };
  }, [reduce]);

  useEffect(() => {
    if (!pinned) {
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;

      const track = trackRef.current;

      if (!track) {
        return;
      }

      const rect = track.getBoundingClientRect();

      const scrollable = Math.max(1, rect.height - innerHeight);
      const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      const next = Math.min(
        beatLabels.length - 1,
        Math.floor(progress * beatLabels.length),
      );

      setBeat(next);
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
  }, [beatLabels.length, pinned]);

  const jumpToBeat = (index: number) => {
    const track = trackRef.current;

    if (!track || !pinned) {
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
    jumpToBeat(beat + 1);
  };

  return (
    <section
      id={id}
      ref={trackRef}
      className={clsx("relative", pinned && "h-[260svh]")}
    >
      <div
        ref={panelRef}
        className={clsx(
          "mx-auto flex w-full max-w-[920px] flex-col items-center justify-center gap-6 px-4 py-16 text-center md:min-h-svh md:px-6 md:pt-24 md:pb-12",
          "short:lg:grid short:lg:max-w-[1160px] short:lg:grid-cols-[2fr_3fr] short:lg:content-center short:lg:gap-x-12 short:lg:gap-y-4 short:lg:pt-20 short:lg:pb-8 short:lg:text-left",
          pinned && "sticky top-0",
        )}
      >
        <header className="flex flex-col items-center gap-2.5 md:gap-3 short:lg:row-span-2 short:lg:items-start">
          <p className="font-bold text-5xl text-white/35 tabular-nums tracking-tight sm:text-6xl lg:text-7xl">
            {time}
          </p>
          <h2 className="text-balance font-bold text-3xl text-white tracking-tight sm:text-5xl">
            {title}
          </h2>
          <p className="max-w-xl text-pretty text-base text-white/75 sm:text-lg">
            {sentence}
          </p>
          <Link
            href={contentPath(locale, "/docs/commands/adventure")}
            className="inline-flex min-h-10 w-fit items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:underline"
          >
            {t("看冒險攻略")} <ArrowRight className="size-4" aria-hidden />
          </Link>
        </header>

        <div
          data-night-stage
          className="w-full max-w-[680px] rounded-xl text-left shadow-2xl shadow-black/50 [&>*]:my-0"
        >
          <AdventureDemo
            locale={locale}
            beat={beat}
            onAdvance={beat < beatLabels.length - 1 ? advance : undefined}
          />
        </div>

        <div className="flex w-full max-w-[680px] flex-col items-center gap-2.5">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl border border-white/10 bg-discord-bg p-1">
            {beatLabels.map((label, index) => (
              <button
                key={label}
                type="button"
                aria-current={index === beat ? "step" : undefined}
                onClick={() => jumpToBeat(index)}
                className={clsx(
                  "min-h-9 cursor-pointer rounded-xl px-3 py-1 font-semibold text-xs transition-[background-color,color,transform] duration-180 ease-out active:scale-[0.97] sm:text-sm",
                  index === beat
                    ? "bg-discord-blurple text-white"
                    : "text-discord-subtle hover:text-white",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            aria-hidden
            className="h-0.5 w-full max-w-[260px] overflow-hidden rounded-full bg-discord-bg"
            hidden={!pinned}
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
