import type { ReactNode } from "react";
import { cn } from "~/utils/cn";
import { STARS } from "./scene";

/* 接近午夜結尾時補滿天空的第二層星群 */
const LATE_STARS = [
  [5, 22, -0.8],
  [19, 16, -2.1],
  [29, 34, -1.5],
  [38, 14, -3.2],
  [47, 24, -0.4],
  [54, 18, -2.6],
  [62, 36, -1.1],
  [71, 18, -2.9],
  [79, 28, -0.7],
  [88, 19, -1.9],
  [94, 34, -3.0],
  [11, 38, -2.3],
  [44, 36, -1.4],
  [83, 42, -0.5],
];

/**
 * The homepage below the hero: one sky pinned behind the page turns from morning to night as it
 * scrolls, the sun crossing it and the dinosaur trotting along the hills until it reaches home at night.
 * The scroll-driven animations live in app.css under `.day-journey`.
 */
export function DayJourney({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className="day-journey relative isolate">
      <div
        aria-hidden
        className="day-sky pointer-events-none sticky top-0 z-0 -mb-[100svh] h-svh overflow-hidden"
      >
        <div className="absolute inset-0 bg-linear-to-b from-day-morning-top to-day-morning-bottom dark:from-day-dim-morning-top dark:to-day-dim-morning-bottom" />
        <div
          data-sky="noon"
          className="absolute inset-0 bg-linear-to-b from-day-noon-top to-day-noon-bottom dark:from-day-dim-noon-top dark:to-day-dim-noon-bottom"
        />
        <div
          data-sky="dusk"
          className="absolute inset-0 bg-linear-to-b from-day-dusk-top to-day-dusk-bottom dark:from-day-dim-dusk-top dark:to-day-dim-dusk-bottom"
        />
        <div
          data-sky="night"
          className="absolute inset-0 bg-linear-to-b from-day-night-top to-day-night-bottom"
        >
          {STARS.map(([left, top, delay]) => (
            <span
              key={`${left}-${top}`}
              style={{
                left: `${left}%`,
                top: `${top}%`,
                animationDelay: `${delay}s`,
              }}
              className="absolute size-1 animate-[twinkle_4s_ease-in-out_infinite] rounded-full bg-white/80 motion-reduce:animate-none"
            />
          ))}
          <div data-sky="stars-late" className="absolute inset-0">
            {LATE_STARS.map(([left, top, delay]) => (
              <span
                key={`late-${left}-${top}`}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  animationDelay: `${delay}s`,
                }}
                className="absolute size-0.5 animate-[twinkle_5s_ease-in-out_infinite] rounded-full bg-white/75 motion-reduce:animate-none"
              />
            ))}
          </div>
          <img
            data-sky="moon"
            src="/home/scene/moon.svg"
            alt=""
            width={84}
            height={88}
            loading="lazy"
            className="absolute top-[9%] right-[12%] max-sm:w-14"
          />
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
          <div data-sky="shade" className="absolute inset-0">
            <div
              data-sky="hills"
              className="absolute bottom-8 left-0 flex h-24 sm:h-32"
            >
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
          </div>
          <div
            data-sky="village"
            className="absolute right-[4%] bottom-7 flex w-(--village-w) items-end justify-end gap-2 sm:gap-3"
          >
            <img
              src="/home/scene/pine.svg"
              alt=""
              loading="lazy"
              className="h-14 w-auto brightness-[.5] sm:h-24"
            />
            <Cottage className="w-16 sm:w-28" />
            <Cottage className="w-12 max-sm:hidden sm:w-22" />
            <img
              src="/home/scene/windmill.svg"
              alt=""
              loading="lazy"
              className="h-14 w-auto brightness-[.5] sm:h-24"
            />
          </div>
          <div
            data-sky="dino"
            className="absolute bottom-6 left-0 w-28 sm:w-36"
          >
            <img
              data-sky="dino-run"
              src="/brand/yeecord/poses/run.png"
              alt=""
              width={1024}
              height={920}
              loading="lazy"
              className="h-auto w-full animate-[trot_.5s_ease-in-out_infinite] motion-reduce:animate-none"
            />
            <img
              data-sky="dino-home"
              src="/brand/yeecord/poses/idle.png"
              alt=""
              width={1024}
              height={920}
              loading="lazy"
              className="absolute inset-0 h-auto w-full"
            />
          </div>
        </div>
      </div>
      <div className="relative z-10">{children}</div>
    </section>
  );
}

/** A cottage on the night hills whose round window lights up as the day ends. */
function Cottage({ className }: { className: string }) {
  return (
    <div className={cn("relative", className)}>
      <img
        src="/home/scene/cottage.svg"
        alt=""
        loading="lazy"
        className="w-full brightness-[.5]"
      />
      {/* 圓窗在 cottage.svg 裡的位置 */}
      <span
        data-sky="window"
        className="absolute top-[46.7%] left-[36.4%] size-[15%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-yee-crown"
      />
    </div>
  );
}
