import {
  DiscordButton,
  DiscordChat,
  DiscordContainer,
  DiscordGallery,
  DiscordMessage,
  DiscordRow,
  DiscordText,
} from "~/components/mdx/discord";
import { commandName } from "~/components/mdx/command-name";
import type { Locale } from "~/i18n";
import { translator } from "~/i18n/translate";

/** The battle message `/冒險` posts on its first turn, as the bot's message preview pins it. */
export function AdventureDemo({ locale }: { locale: Locale }) {
  const t = translator(locale);

  return (
    <DiscordChat>
      <DiscordMessage command={{ user: t("小龍"), name: commandName("adventure", locale), used: t("使用了") }}>
        <DiscordContainer accent>
          <DiscordGallery
            items={[
              {
                src: "/img/rpg/battle-opening.webp",
                description: t("第一回合，鳶妖還有兩層羽甲，準備俯衝小龍，造成 55 點傷害。"),
              },
            ]}
          />
          <DiscordText>
            <small>{t("小龍還在想 ・ 阿海還在想")}</small>
          </DiscordText>
          <DiscordRow>
            <DiscordButton>{t("擋下俯衝")}</DiscordButton>
            <DiscordButton>{t("破甲 0/2")}</DiscordButton>
            <DiscordButton>{t("趁隙攻擊")}</DiscordButton>
            <DiscordButton>⋯</DiscordButton>
          </DiscordRow>
        </DiscordContainer>
      </DiscordMessage>
    </DiscordChat>
  );
}
