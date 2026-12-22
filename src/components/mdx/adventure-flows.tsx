"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import {
  AppEmoji,
  DiscordButton,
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
    breaking: {
      caption: "两个人在同一次俯冲都按破甲，才能打断并拆掉一层羽甲",
    },
  },
} satisfies Partial<Record<Locale, unknown>>;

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
