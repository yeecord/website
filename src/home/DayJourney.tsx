import clsx from "clsx";
import type { ReactNode } from "react";
import { STARS } from "./scene";

/**
 * The homepage below the hero: one sky pinned behind the page turns from morning to night as it
 * scrolls, the sun crossing it and the dinosaur trotting along the hills, while the hours scroll over it.
 * The scroll-driven animations live in app.css under `.day-journey`.
 */
export function DayJourney({ label, children }: { label: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="day-journey relative isolate">
      <div aria-hidden className="day-sky pointer-events-none sticky top-0 z-0 -mb-[100svh] h-svh overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-b from-day-morning-top to-day-morning-bottom dark:from-day-dim-morning-top dark:to-day-dim-morning-bottom" />
        <div data-sky="noon" className="absolute inset-0 bg-linear-to-b from-day-noon-top to-day-noon-bottom dark:from-day-dim-noon-top dark:to-day-dim-noon-bottom" />
        <div data-sky="dusk" className="absolute inset-0 bg-linear-to-b from-day-dusk-top to-day-dusk-bottom dark:from-day-dim-dusk-top dark:to-day-dim-dusk-bottom" />
        <div data-sky="night" className="absolute inset-0 bg-linear-to-b from-day-night-top to-day-night-bottom">
          {STARS.map(([left, top, delay]) => (
            <span
              key={`${left}-${top}`}
              style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }}
              className="absolute size-1 animate-[twinkle_4s_ease-in-out_infinite] rounded-full bg-white/80 motion-reduce:animate-none"
            />
          ))}
          <img src="/home/scene/moon.svg" alt="" width={84} height={88} loading="lazy" className="absolute top-[9%] right-[12%] max-sm:w-14" />
        </div>
        <img
          data-sky="sun"
          src="/home/scene/sun.svg"
          alt=""
          width={120}
          height={120}
          className="absolute top-[11%] left-0 w-24 max-sm:w-16"
        />
        <div className="absolute inset-x-0 bottom-0 h-32 sm:h-40">
          <div data-sky="hills" className="absolute bottom-8 left-0 flex h-24 sm:h-32">
            {[0, 1, 2].map((copy) => (
              <img
                key={copy}
                src="/home/scene/hills-tile.svg"
                alt=""
                width={1998}
                height={273}
                className="h-full w-auto max-w-none dark:brightness-[.34] dark:saturate-[1.6]"
              />
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 h-9 bg-yee-grass dark:bg-day-grass-dim" />
          <div data-sky="shade" className="absolute inset-0 bg-day-night-top" />
          <div data-sky="dino" className="absolute bottom-6 left-0 w-28 sm:w-36">
            <img
              src="/brand/yeecord/poses/run.png"
              alt=""
              width={1024}
              height={920}
              loading="lazy"
              className="h-auto w-full animate-[trot_.5s_ease-in-out_infinite] motion-reduce:animate-none"
            />
          </div>
        </div>
      </div>
      <div className="relative z-10">{children}</div>
    </section>
  );
}

type Tone = "light" | "dark";

const tones: Record<Tone, { heading: string; body: string; time: string }> = {
  light: {
    heading: "text-day-ink dark:text-white",
    body: "text-day-ink/75 dark:text-white/75",
    time: "text-day-time-light dark:text-day-time-dark",
  },
  dark: { heading: "text-white", body: "text-white/75", time: "text-day-time-dark" },
};

/** One hour of the day: its time, what the dinosaur does then, and the channel where it happens. */
export function Station({
  time,
  title,
  sentence,
  tone,
  side,
  children,
}: {
  time: string;
  title: ReactNode;
  sentence: ReactNode;
  tone: Tone;
  side: "left" | "right";
  children: ReactNode;
}) {
  const look = tones[tone];

  return (
    <div className="mx-auto grid min-h-[90svh] w-full max-w-[1100px] items-center gap-10 px-4 pt-24 pb-48 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14 md:px-6">
      <div className={clsx("flex min-w-0 flex-col gap-4", side === "left" && "md:order-2")}>
        <p className={clsx("font-bold text-6xl tabular-nums tracking-tight sm:text-8xl", look.time)}>{time}</p>
        <h2 className={clsx("text-balance font-bold text-3xl tracking-tight [overflow-wrap:break-word] sm:text-5xl", look.heading)}>
          {title}
        </h2>
        <p className={clsx("max-w-md text-pretty text-lg sm:text-xl", look.body)}>{sentence}</p>
      </div>
      <div data-station={side} className="min-w-0 rounded-xl shadow-2xl shadow-black/30 [&>*]:my-0">
        {children}
      </div>
    </div>
  );
}
