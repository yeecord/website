"use client";

import { useRef, useState } from "react";
import { Check, RotateCcw, Undo2 } from "lucide-react";
import { DiscordButton, DiscordSurface } from "~/components/mdx/discord";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";
import { cn } from "~/utils/cn";
import { BattleScene } from "./trials/battle-scene";
import { trialCopy, type TrialCopy } from "./trials/copy";
import {
  choose,
  first,
  loadTrial,
  opponents,
  position,
  start,
  undo,
  type Boss,
  type Move,
  type Trial,
} from "./trials/match";

type Attempts = Partial<Record<Boss, Trial | "loading" | "error">>;

const changes: ("health" | "energy" | "boss")[] = ["health", "energy", "boss"];

function advice(trial: Trial, boss: Boss, t: TrialCopy) {
  const at = position(trial);
  const last = trial.history.at(-1);
  const before =
    trial.history.at(-2)?.position ??
    trial.positions[trial.positions.length - 1];
  const { previous } = trial;

  if (previous && !trial.comparing) {
    return `${t.previous}${t[previous.move]} ・ ${t.health} ${previous.position.health} ・ ${t.energy} ${previous.position.energy}`;
  }
  if (at.forecast === "cleared") {
    return t.title;
  }
  if (at.attack === null) {
    return t[boss].hint;
  }
  if (previous && last) {
    const differences = [`${t[previous.move]} → ${t[last.move]}`];

    for (const stat of changes) {
      if (previous.position[stat] !== at[stat]) {
        differences.push(
          `${stat === "boss" ? t[boss].name : t[stat]} ${previous.position[stat]} → ${at[stat]}`,
        );
      }
    }
    return (
      <span className="inline-flex flex-wrap justify-center gap-x-3">
        {differences.map((value) => (
          <span key={value} className="whitespace-nowrap">
            {value}
          </span>
        ))}
      </span>
    );
  }
  if (at.turn > before.turn + 1) {
    return t.recovery;
  }
  if (!last) {
    return at.counter === null ? t.defendHint : t.counterHint;
  }
  return `${t[last.move]} ・ ${t.health} ${before.health} → ${at.health} ・ ${t.energy} ${before.energy} → ${at.energy}`;
}

export function PracticeTurn({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(trialCopy, locale);
  const [boss, setBoss] = useState<Boss>("kite");
  const [attempts, setAttempts] = useState<Attempts>(() => ({ kite: first() }));
  const actions = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const trial = attempts[boss];

  function update(foe: Boss, entry: Trial | "loading" | "error") {
    setAttempts((all) => ({ ...all, [foe]: entry }));
  }

  async function select(foe: Boss) {
    setBoss(foe);
    if (attempts[foe] && attempts[foe] !== "error") {
      return;
    }
    update(foe, "loading");
    try {
      update(foe, await loadTrial(foe));
    } catch {
      update(foe, "error");
    }
  }

  function advance() {
    const next = opponents[(opponents.indexOf(boss) + 1) % opponents.length];

    tabs.current
      ?.querySelector<HTMLButtonElement>(`[data-foe="${next}"]`)
      ?.focus({ preventScroll: true });
    void select(next);
  }

  function play(current: Trial, move: Move) {
    const next = choose(current, move);

    update(boss, next);
    if (position(next).attack === null) {
      actions.current?.focus({ preventScroll: true });
    }
  }

  const active = typeof trial === "object" ? trial : undefined;
  const at = active && position(active);
  const moves: Move[] = [
    "attack",
    "defend",
    at && at.hatchling !== null ? "hatchling" : "counter",
  ];

  return (
    <DiscordSurface className="p-2 sm:p-3">
      <div role="group" aria-label={t.practice}>
        <div ref={tabs} className="grid grid-cols-3 gap-1.5">
          {opponents.map((foe) => {
            const entry = attempts[foe];
            const cleared = typeof entry === "object" && entry.cleared;

            return (
              <button
                type="button"
                key={foe}
                data-foe={foe}
                aria-pressed={foe === boss}
                onClick={() => select(foe)}
                className={cn(
                  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-0.5 rounded-lg border text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 motion-reduce:transition-none",
                  foe === boss
                    ? "border-amber-200/40 bg-amber-200/10 text-amber-200"
                    : "border-white/5 text-discord-text hover:bg-white/5",
                )}
              >
                {cleared && (
                  <>
                    <Check aria-hidden className="size-3.5 text-teal-300" />
                    <span className="sr-only">{t.earned} </span>
                  </>
                )}
                {t[foe].name}
              </button>
            );
          })}
        </div>
        <div role="status" aria-atomic="true">
          <div className="flex min-h-11 flex-wrap items-center justify-center gap-x-2 py-1 text-sm">
            <strong className="text-amber-200">{t[boss].title}</strong>
            <span>{t[boss].goal}</span>
          </div>
          {active && at ? (
            <>
              <BattleScene
                boss={boss}
                at={at}
                opening={active.positions[active.positions.length - 1]}
                t={t}
              />
              <div className="flex min-h-12 items-center justify-center px-1 py-1 text-center text-[13px] leading-5 text-balance text-slate-300 tabular-nums">
                {advice(active, boss, t)}
              </div>
            </>
          ) : (
            <div className="grid min-h-48 place-items-center">
              {trial === "error" ? t.error : t.loading}
            </div>
          )}
        </div>
        <div
          ref={actions}
          tabIndex={-1}
          className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          {active && at ? (
            <>
              {at.attack !== null && (
                <div className="mb-1.5 grid grid-cols-3 gap-1.5">
                  {moves.map((move) => (
                    <DiscordButton
                      key={move === "hatchling" ? "counter" : move}
                      className="min-h-10"
                      disabled={at[move] === null}
                      onClick={() => play(active, move)}
                    >
                      {move === "attack" && at.hatchling !== null
                        ? t.mother
                        : t[move]}
                    </DiscordButton>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-1.5">
                <DiscordButton
                  className="min-h-10 grow"
                  disabled={!active.history.length}
                  onClick={() => update(boss, undo(active))}
                >
                  <Undo2 aria-hidden className="mr-1 inline size-4" />
                  {t.undo}
                </DiscordButton>
                <DiscordButton
                  className="min-h-10 grow"
                  disabled={!active.history.length}
                  variant={
                    at.attack === null && at.forecast !== "cleared"
                      ? "primary"
                      : "secondary"
                  }
                  onClick={() =>
                    update(boss, start(active.positions, active.cleared))
                  }
                >
                  <RotateCcw aria-hidden className="mr-1 inline size-3.5" />
                  {t.restart}
                </DiscordButton>
                {at.forecast === "cleared" && (
                  <DiscordButton
                    variant="primary"
                    className="min-h-10 grow"
                    onClick={advance}
                  >
                    {t.next}
                  </DiscordButton>
                )}
              </div>
            </>
          ) : trial === "error" ? (
            <DiscordButton onClick={() => select(boss)}>
              {t.retry}
            </DiscordButton>
          ) : null}
        </div>
      </div>
    </DiscordSurface>
  );
}
