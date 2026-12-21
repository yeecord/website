"use client";

import clsx from "clsx";
import {
  DiscordButton,
  DiscordChat,
  DiscordContainer,
  DiscordMessage,
  DiscordRow,
  DiscordText,
} from "~/components/mdx/discord";
import { HintedButton } from "~/components/mdx/flow";
import { commandName } from "~/components/mdx/command-name";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

type AdventureDemoProps = {
  locale: Locale;
  beat?: number;
  onAdvance?: () => void;
};

export function adventureSteps(locale: Locale) {
  const t = translator(locale);

  return [t("赤尾鳶準備俯衝"), t("小龍已出招"), t("赤尾鳶暈眩")];
}

export function AdventureDemo(props: AdventureDemoProps) {
  return (
    <DiscordChat>
      <AdventureMessage {...props} />
    </DiscordChat>
  );
}

/** The `/冒險` battle message on its own, for a frame that already draws the chat surface. */
export function AdventureMessage({
  locale,
  beat = 0,
  onAdvance,
}: AdventureDemoProps) {
  const t = translator(locale);
  const interrupted = beat >= 2;
  const lastBreak = beat === 1;
  const variant = lastBreak ? "primary" : "secondary";
  const label = lastBreak ? t("再一下就中斷") : t("破甲 0/2");

  return (
    <DiscordMessage
      command={{
        user: t("小龍"),
        name: commandName("adventure", locale),
        used: t("使用了"),
      }}
    >
      <DiscordContainer accent>
        <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-discord-embed">
          <img
            src="/img/rpg/battle-opening.webp"
            alt={t("第 1 回合，赤尾鳶有兩層羽甲，準備俯衝小龍，傷害 55 點")}
            width={1040}
            height={585}
            draggable={false}
            aria-hidden={interrupted}
            className={clsx(
              "block size-full object-cover transition-opacity duration-240 ease-out motion-reduce:transition-none",
              interrupted ? "opacity-0" : "opacity-100",
            )}
          />
          <img
            src="/img/rpg/battle-interrupt.webp"
            alt={t("第 2 回合，兩人一起中斷俯衝，赤尾鳶陷入暈眩，羽甲剩 1 層")}
            width={1040}
            height={585}
            loading="lazy"
            draggable={false}
            aria-hidden={!interrupted}
            className={clsx(
              "absolute inset-0 block size-full object-cover transition-[opacity,transform] duration-280 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              interrupted ? "scale-100 opacity-100" : "scale-[1.015] opacity-0",
            )}
          />
        </div>
        <DiscordText>
          <small>
            {lastBreak && !interrupted
              ? t("小龍已出招 ・ 阿海還在想")
              : t("小龍還在想 ・ 阿海還在想")}
          </small>
        </DiscordText>
        {interrupted ? (
          <DiscordRow>
            <DiscordButton>{t("趁暈猛攻")}</DiscordButton>
            <DiscordButton emoji="book">{t("招式")}</DiscordButton>
          </DiscordRow>
        ) : (
          <DiscordRow>
            <DiscordButton>{t("擋下俯衝")}</DiscordButton>
            {onAdvance ? (
              <HintedButton variant={variant} onClick={onAdvance}>
                {label}
              </HintedButton>
            ) : (
              <DiscordButton variant={variant}>{label}</DiscordButton>
            )}
            <DiscordButton>{t("攻擊")}</DiscordButton>
            <DiscordButton emoji="book">{t("招式")}</DiscordButton>
          </DiscordRow>
        )}
      </DiscordContainer>
    </DiscordMessage>
  );
}
