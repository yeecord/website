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
import { ClickHint } from "~/components/mdx/flow";
import { commandName } from "~/components/mdx/command-name";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

type AdventureDemoProps = {
  locale: Locale;
  beat?: number;
  onAdvance?: () => void;
};

/* 兩張實際戰報圖疊在同一個 16:9 畫框裡，由捲動或點擊切換四個節拍：
   0 開場 → 1 小龍按破甲 → 2 阿海補破甲 → 3 第二回合中斷並拆羽甲 */
export function AdventureDemo({
  locale,
  beat = 0,
  onAdvance,
}: AdventureDemoProps) {
  const t = translator(locale);
  const interrupted = beat >= 3;

  const statusLine =
    beat === 1
      ? t("小龍已出招 ・ 阿海還在想")
      : beat === 2
        ? t("小龍已出招 ・ 阿海已出招")
        : t("小龍還在想 ・ 阿海還在想");

  const breakLabel =
    beat === 1 ? t("破甲 1/2") : beat === 2 ? t("破甲 2/2") : t("破甲 0/2");

  const showHint = beat === 1 || beat === 2;

  return (
    <DiscordChat>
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
              alt={t(
                "第一回合，鳶妖還有兩層羽甲，準備俯衝小龍，造成 55 點傷害。",
              )}
              width={1280}
              height={720}
              draggable={false}
              className={clsx(
                "block size-full object-cover transition-opacity duration-240 ease-out motion-reduce:transition-none",
                interrupted ? "opacity-0" : "opacity-100",
              )}
            />
            <img
              src="/img/rpg/battle-interrupt.webp"
              alt={t(
                "第二回合，雙人破甲中斷了俯衝，鳶妖羽甲剩 1 層並陷入暈眩。",
              )}
              width={1280}
              height={720}
              loading="lazy"
              draggable={false}
              aria-hidden={!interrupted}
              className={clsx(
                "absolute inset-0 block size-full object-cover transition-[opacity,transform] duration-280 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
                interrupted
                  ? "scale-100 opacity-100"
                  : "scale-[1.015] opacity-0",
              )}
            />
          </div>
          <DiscordText>
            <small>{statusLine}</small>
          </DiscordText>
          {interrupted ? (
            <DiscordRow>
              <DiscordButton variant="primary" onClick={onAdvance}>
                {t("趁暈猛攻")}
              </DiscordButton>
              <DiscordButton onClick={onAdvance}>{t("防禦")}</DiscordButton>
              <DiscordButton>⋯</DiscordButton>
            </DiscordRow>
          ) : (
            <DiscordRow>
              <DiscordButton>{t("擋下俯衝")}</DiscordButton>
              <span className="relative inline-flex">
                <DiscordButton
                  variant={showHint ? "primary" : "secondary"}
                  pressed={showHint}
                  onClick={onAdvance}
                >
                  {breakLabel}
                </DiscordButton>
                {showHint ? <ClickHint className="-right-1 -bottom-1" /> : null}
              </span>
              <DiscordButton>{t("趁隙攻擊")}</DiscordButton>
              <DiscordButton>⋯</DiscordButton>
            </DiscordRow>
          )}
        </DiscordContainer>
      </DiscordMessage>
    </DiscordChat>
  );
}
