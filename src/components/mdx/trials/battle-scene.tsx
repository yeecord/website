import { cn } from "~/utils/cn";
import type { TrialCopy } from "./copy";
import type { Boss, Position } from "./match";

function forecast(boss: Boss, at: Position, t: TrialCopy) {
  switch (at.forecast) {
    case "dive":
    case "slam":
    case "stomp":
    case "charge": {
      const amount = at.hits > 1 ? `${at.power} × ${at.hits}` : at.power;

      return `${t[boss].name}${t.prepare}${t[at.forecast]} ${amount}`;
    }
    case "left":
    case "right":
      return `${t[at.forecast]}${t.patch} ${at.power} ${t.points}${t.shell}`;
    case "molt":
      return t.molt;
    case "cleared":
      return `${t[boss].title}・${t.cleared}`;
    case "won":
      return t.won;
    case "lost":
      return t.lost;
  }
}

function Health({
  name,
  value,
  max,
  enemy = false,
}: {
  name: string;
  value: number;
  max: number;
  enemy?: boolean;
}) {
  return (
    <div className="min-w-0 flex-1">
      <div
        className={cn(
          "mb-1 flex justify-between gap-1 font-bold",
          enemy && "flex-row-reverse",
        )}
      >
        <span>{name}</span>
        <span>
          {value}
          <span className="text-[.8em] text-slate-300">/{max}</span>
        </span>
      </div>
      <div
        className={cn(
          "flex h-[clamp(8px,2cqw,12px)] overflow-hidden rounded-sm border border-amber-200 bg-black/40 p-px",
          enemy ? "skew-x-12 justify-end" : "-skew-x-12",
        )}
      >
        <span
          style={{ width: `${(value / max) * 100}%` }}
          className={cn(
            "h-full bg-linear-to-b",
            enemy
              ? "from-purple-200 to-purple-500"
              : "from-amber-100 to-amber-500",
          )}
        />
      </div>
    </div>
  );
}

export function BattleScene({
  boss,
  at,
  opening,
  t,
}: {
  boss: Boss;
  at: Position;
  opening: Position;
  t: TrialCopy;
}) {
  const won = at.forecast === "cleared";
  const done = at.attack === null;

  return (
    <div className="@container relative isolate overflow-hidden rounded-lg border border-white/10 bg-[#0b1126] text-amber-50 tabular-nums">
      <img
        alt=""
        src="/img/rpg/backdrop.webp"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
      <div
        aria-hidden
        className="flex items-start gap-[2cqw] bg-linear-to-b from-[#090d22]/90 to-transparent px-[4cqw] py-2 text-[clamp(12px,4.2cqw,16px)]"
      >
        <div className="flex-1">
          <Health name={t.you} value={at.health} max={opening.health} />
          <div className="mt-1.5 flex items-center gap-1 text-[.85em] font-bold text-cyan-100">
            {t.energy}
            {[1, 2, 3].map((n) => (
              <span
                key={n}
                className={cn(
                  "h-2 w-[4.6cqw] -skew-x-12 rounded-[2px] border border-cyan-100/70",
                  n <= at.energy ? "bg-cyan-300" : "bg-black/60",
                )}
              />
            ))}
          </div>
        </div>
        <div className="relative isolate flex size-[clamp(44px,13cqw,76px)] flex-col items-center justify-center rounded-full bg-[#090d22] font-bold text-amber-300">
          <img
            src="/img/rpg/emblem.webp"
            className="absolute inset-0 -z-10 size-full"
            alt=""
          />
          <span className="text-[clamp(9px,2.5cqw,13px)] leading-none">
            {t.turn}
          </span>
          <span className="text-[clamp(15px,5.5cqw,28px)] leading-none">
            {at.turn}
          </span>
        </div>
        <div className="flex-1">
          <Health
            name={t[boss].name}
            value={at.boss}
            max={opening.boss}
            enemy
          />
          {at.shell > 0 && (
            <div className="mt-1 text-right text-[.9em] font-bold text-amber-200">
              {t.shell} {at.shell}
            </div>
          )}
        </div>
      </div>
      <div className="relative flex h-[clamp(100px,35cqw,195px)] items-end justify-around px-[3cqw]">
        <img
          src="/img/rpg/yee-red.webp"
          alt=""
          className={cn(
            "h-[79%] w-auto drop-shadow-lg",
            at.health === 0 && "opacity-50",
          )}
        />
        <img
          src={`/img/rpg/${boss}.webp`}
          alt=""
          className={cn(
            "h-full w-auto drop-shadow-lg",
            at.boss === 0 && "opacity-50",
          )}
        />
        {at.hatchling !== null && (
          <img
            src="/img/rpg/hatchling.webp"
            alt=""
            className="absolute bottom-0 right-[39%] h-[37%] w-auto drop-shadow-md"
          />
        )}
      </div>
      <div className="flex justify-center bg-linear-to-t from-[#090d22] to-transparent px-1 pt-1 pb-3">
        <div
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border bg-[#0b1126]/95 px-3 py-1 text-center text-sm leading-5 font-bold @md:text-base",
            won
              ? "border-teal-300 text-teal-200"
              : "border-amber-300 text-amber-200",
          )}
        >
          {!done && (
            <img alt="" className="size-4" src="/img/rpg/warning.webp" />
          )}
          {forecast(boss, at, t)}
        </div>
      </div>
      <span className="sr-only">
        {t.turn} {at.turn}，{t.you} {t.health} {at.health}，{t.energy}{" "}
        {at.energy}，{t[boss].name} {t.health} {at.boss}
        {at.shell > 0 ? `，${t.shell} ${at.shell}` : ""}
      </span>
    </div>
  );
}
