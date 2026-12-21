"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import {
  AppEmoji,
  DiscordButton,
  DiscordChat,
  DiscordContainer,
  DiscordMessage,
  DiscordRow,
  DiscordText,
  Mention,
} from "~/components/mdx/discord";
import {
  chatCopy,
  FlowFrame,
  HintedButton,
  Scene,
} from "~/components/mdx/flow";
import { AdventureMessage, adventureSteps } from "~/home/AdventureDemo";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";

/* 開船訊息的文字照 yeecord 的 assets/i18n 和 tests/fixtures-generated/messages/rpg_boarding.json */
const T = {
  "zh-tw": {
    leader: "小龍",
    partner: "阿海",
    boarding: {
      steps: ["開船", "阿海上船就開打"],
      caption: "指定阿海當隊友後，只有他能按「上船」",
      title: "小龍要出海打赤尾鳶",
      waiting: "等",
      timer: "每回合 45 秒，逾時自動防禦",
      tide: "今天風平浪靜",
      board: "上船",
      solo: "一個人出發",
      practice: "先練一場",
      destination: "#練習戰",
    },
    practice: {
      title: "練習戰・濃霧",
      attack: "攻擊",
      defend: "防禦",
      counter: "迎擊",
      undo: "退回一招",
      opening: "赤尾鳶準備俯衝，這一下會扣 55 點血",
      health: "你剩",
      energy: "格能量",
      boss: "赤尾鳶剩",
      hp: "點血",
      previous: (name: string) => `上次用「${name}」`,
      hpChange: "血量",
      energyChange: "能量",
    },
    breaking: {
      caption: "兩個人在同一次俯衝都按破甲，才能中斷並拆掉一層羽甲",
    },
  },
  "zh-cn": {
    leader: "小龙",
    partner: "阿海",
    boarding: {
      steps: ["开船", "阿海上船就开打"],
      caption: "指定阿海为队友后，只有他能点“上船”",
      title: "小龙要出海打赤尾鸢",
      waiting: "等",
      timer: "每回合 45 秒，超时自动防御",
      tide: "今天风平浪静",
      board: "上船",
      solo: "一个人出发",
      practice: "先练一场",
      destination: "#练习战",
    },
    practice: {
      title: "练习战・浓雾",
      attack: "攻击",
      defend: "防御",
      counter: "迎击",
      undo: "撤回一步",
      opening: "赤尾鸢准备俯冲，这一下会扣 55 点血",
      health: "你还剩",
      energy: "格能量",
      boss: "赤尾鸢还剩",
      hp: "点血",
      previous: (name: string) => `上次用“${name}”`,
      hpChange: "血量",
      energyChange: "能量",
    },
    breaking: {
      caption: "两个人在同一次俯冲都按破甲，才能打断并拆掉一层羽甲",
    },
  },
} satisfies Partial<Record<Locale, unknown>>;

// The opening in yeecord's rpg_practice fixture, with the same tide and opponent.
const outcomes = {
  opening: { health: 90, energy: 1, boss: 75 },
  attack: { health: 35, energy: 2, boss: 63 },
  defend: { health: 85, energy: 2, boss: 75 },
  counter: { health: 85, energy: 0, boss: 53 },
};

type Move = keyof Omit<typeof outcomes, "opening">;

const choices: Move[] = ["attack", "defend", "counter"];

export function PracticeTurn({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale).practice;
  const [{ move, previous }, setTurn] = useState<{
    move: keyof typeof outcomes;
    previous?: Move;
  }>({ move: "opening" });
  const result = outcomes[move];
  const before = previous && previous !== move ? outcomes[previous] : undefined;
  const changes: string[] = [];

  if (before && move !== "opening") {
    if (before.health !== result.health) {
      changes.push(`${t.hpChange} ${before.health} → ${result.health}`);
    }
    if (before.energy !== result.energy) {
      changes.push(`${t.energyChange} ${before.energy} → ${result.energy}`);
    }
  }

  function choose(next: keyof typeof outcomes) {
    setTurn({ move: next, previous: move === "opening" ? previous : move });
  }

  return (
    <DiscordChat>
      <DiscordMessage time={chatCopy(locale).time}>
        <DiscordContainer accent>
          <DiscordText>
            <h2>
              <AppEmoji name="play" /> {t.title}
            </h2>
          </DiscordText>
          <div role="status" aria-atomic="true" className="tabular-nums">
            <DiscordText>
              {move === "opening" ? (
                t.opening
              ) : (
                <strong>
                  {before && previous ? `${t[previous]} → ` : null}
                  {t[move]}
                </strong>
              )}
              <br />
              {t.health} {result.health} {t.hp} · {result.energy} {t.energy}
              <br />
              {t.boss} {result.boss} {t.hp}
              {previous && before && (
                <>
                  <br />
                  {move === "opening"
                    ? `${t.previous(t[previous])} ${before.health} ${t.hp} · ${before.energy} ${t.energy}`
                    : changes.join(" · ")}
                </>
              )}
            </DiscordText>
          </div>
          <DiscordRow>
            {choices.map((action) => (
              <DiscordButton
                key={action}
                variant={action === move ? "primary" : "secondary"}
                onClick={() => choose(action)}
              >
                {t[action]}
              </DiscordButton>
            ))}
          </DiscordRow>
          <DiscordRow>
            <DiscordButton
              disabled={move === "opening"}
              onClick={() => choose("opening")}
            >
              {t.undo}
            </DiscordButton>
          </DiscordRow>
        </DiscordContainer>
      </DiscordMessage>
    </DiscordChat>
  );
}

/** Start the first turn when the invited player boards. */
export function AdventureBoardingDemo({
  locale = "zh-tw",
}: {
  locale?: Locale;
}) {
  const t = localized(T, locale);
  const chat = chatCopy(locale);
  const [step, setStep] = useState(0);

  return (
    <FlowFrame
      labels={t.boarding.steps}
      step={step}
      onPick={setStep}
      caption={t.boarding.caption}
    >
      <AnimatePresence mode="wait" initial={false}>
        {step === 0 ? (
          <Scene id={0}>
            <DiscordMessage
              time={chat.time}
              command={chat.command(t.leader, "adventure")}
            >
              <DiscordContainer accent>
                <DiscordText>
                  <h2>
                    <AppEmoji name="swords" /> {t.boarding.title}
                  </h2>
                </DiscordText>
                <DiscordText>
                  <small>
                    {t.boarding.waiting} <Mention>@{t.partner}</Mention>{" "}
                    {t.boarding.board}
                    <br />
                    <span className="inline-block">{t.boarding.timer}</span>
                    <br />
                    {t.boarding.tide}
                  </small>
                </DiscordText>
                <DiscordRow>
                  <HintedButton variant="primary" onClick={() => setStep(1)}>
                    {t.boarding.board}
                  </HintedButton>
                  <DiscordButton>{t.boarding.solo}</DiscordButton>
                  <a href={t.boarding.destination}>
                    <DiscordButton emoji="play">
                      {t.boarding.practice}
                    </DiscordButton>
                  </a>
                </DiscordRow>
              </DiscordContainer>
            </DiscordMessage>
          </Scene>
        ) : (
          <Scene id={1}>
            <AdventureMessage locale={locale} />
          </Scene>
        )}
      </AnimatePresence>
    </FlowFrame>
  );
}

/** Let both players interrupt a dive in the same turn. */
export function AdventureBreakDemo({ locale = "zh-tw" }: { locale?: Locale }) {
  const t = localized(T, locale);
  const [step, setStep] = useState(0);
  const steps = adventureSteps(locale);

  return (
    <FlowFrame
      labels={steps}
      step={step}
      onPick={setStep}
      caption={t.breaking.caption}
    >
      <div aria-live="polite">
        <AdventureMessage
          locale={locale}
          beat={step}
          onAdvance={
            step < steps.length - 1 ? () => setStep(step + 1) : undefined
          }
        />
      </div>
    </FlowFrame>
  );
}
