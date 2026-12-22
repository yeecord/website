import { asMarkdown } from "fumadocs-core/server";
import { ImageZoom } from "fumadocs-ui/components/image-zoom";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { ComponentProps, FC, ImgHTMLAttributes } from "react";
import Adsense from "~/components/mdx/Adsense";
import { BranchReplay } from "~/components/mdx/branch-replay";
import {
  DiscordButton,
  DiscordChat,
  DiscordContainer,
  DiscordFile,
  DiscordGallery,
  DiscordInteractionStatus,
  DiscordMessage,
  DiscordRow,
  DiscordSection,
  DiscordSelect,
  DiscordSeparator,
  DiscordText,
  DiscordThumbnail,
  Mention,
  SlashCommand,
  Spoiler,
  Timestamp,
} from "~/components/mdx/discord";
import {
  BattleCardAnatomy,
  CoverCompare,
  KiteMoveOrder,
} from "~/components/mdx/adventure-figures";
import {
  AdventureBoardingDemo,
  AdventureBreakDemo,
} from "~/components/mdx/adventure-flows";
import { PracticeTurn } from "~/components/mdx/practice-turn";
import { CommandPermissionsDemo } from "~/components/mdx/command-permissions-flow";
import {
  ChannelPermissionDemo,
  RoleOrderDemo,
} from "~/components/mdx/discord-demo";
import {
  AutoChannelsDemo,
  GiveawayFlowDemo,
  LockChannelDemo,
  PollFlowDemo,
  RoleMenuDemo,
} from "~/components/mdx/feature-flows";
import { FormFlowDemo } from "~/components/mdx/form-flow";
import { FormBuilderDemo } from "~/components/mdx/form-builder";
import { LinkButton } from "~/components/mdx/LinkButton";
import type { Locale } from "~/i18n";
import { commandText } from "./cmd";
import { optionName } from "./command-name";
import { SlashCommandTour } from "~/components/mdx/slash-tour";

export * from "./Adsense";
export * from "./discord";
export * from "./discord-modal";
export * from "./LinkButton";

export const mdxComponents = {
  ...defaultMdxComponents,
  Adsense,
  AdventureBoardingDemo,
  AdventureBreakDemo,
  PracticeTurn,
  AutoChannelsDemo,
  BattleCardAnatomy,
  BranchReplay,
  ChannelPermissionDemo,
  CommandPermissionsDemo,
  CoverCompare,
  DiscordButton,
  DiscordChat,
  DiscordContainer,
  DiscordFile,
  DiscordGallery,
  DiscordInteractionStatus,
  DiscordMessage,
  DiscordRow,
  DiscordSection,
  DiscordSelect,
  DiscordSeparator,
  DiscordText,
  DiscordThumbnail,
  FormBuilderDemo,
  FormFlowDemo,
  GiveawayFlowDemo,
  KiteMoveOrder,
  LockChannelDemo,
  PollFlowDemo,
  RoleMenuDemo,
  LinkButton,
  Mention,
  img: ImageZoom as FC<ImgHTMLAttributes<HTMLImageElement>>,
  RoleOrderDemo,
  SlashCommand,
  SlashCommandTour,
  Spoiler,
  Timestamp,
};

// the demos carry their own copy, so bind the page locale where they are rendered
export function localeMdxComponents(locale: Locale) {
  return {
    AdventureBoardingDemo: () => <AdventureBoardingDemo locale={locale} />,
    AdventureBreakDemo: () => <AdventureBreakDemo locale={locale} />,
    PracticeTurn: () => <PracticeTurn locale={locale} />,
    AutoChannelsDemo: () => <AutoChannelsDemo locale={locale} />,
    BattleCardAnatomy: () => <BattleCardAnatomy locale={locale} />,
    Callout: (props: ComponentProps<typeof defaultMdxComponents.Callout>) => {
      if (asMarkdown()) {
        return (
          <blockquote>
            {props.title && (
              <p>
                <strong>{props.title}</strong>
              </p>
            )}
            {props.children}
          </blockquote>
        );
      }

      return <defaultMdxComponents.Callout {...props} />;
    },
    Card: (props: ComponentProps<typeof defaultMdxComponents.Card>) => {
      if (asMarkdown()) {
        return (
          <p>
            <a href={props.href}>{props.title}</a> {props.description}
            {props.children}
          </p>
        );
      }

      return <defaultMdxComponents.Card {...props} />;
    },
    ChannelPermissionDemo: (
      props: ComponentProps<typeof ChannelPermissionDemo>,
    ) => {
      if (asMarkdown()) {
        return (
          <>
            {props.title}
            {props.permissions && (
              <ul>
                {props.permissions.map(({ name, enabled }) => (
                  <li key={name}>
                    {enabled ? "✅" : "❌"} {name}
                  </li>
                ))}
              </ul>
            )}
            {props.caption}
          </>
        );
      }

      return <ChannelPermissionDemo locale={locale} {...props} />;
    },
    CommandPermissionsDemo: () => <CommandPermissionsDemo locale={locale} />,
    CoverCompare: () => <CoverCompare locale={locale} />,
    FormBuilderDemo: () => <FormBuilderDemo locale={locale} />,
    FormFlowDemo: () => <FormFlowDemo locale={locale} />,
    GiveawayFlowDemo: () => <GiveawayFlowDemo locale={locale} />,
    KiteMoveOrder: () => <KiteMoveOrder locale={locale} />,
    LockChannelDemo: () => <LockChannelDemo locale={locale} />,
    PollFlowDemo: () => <PollFlowDemo locale={locale} />,
    RoleMenuDemo: () => <RoleMenuDemo locale={locale} />,
    RoleOrderDemo: () => <RoleOrderDemo locale={locale} />,
    SlashCommand: (props: ComponentProps<typeof SlashCommand>) => {
      const target = asMarkdown();

      if (target) {
        return (
          <>
            {commandText(props.name, locale)}
            {target === "markdown" &&
              props.options?.map((option) => (
                <span key={option.name}>
                  {" "}
                  <code>
                    {optionName(props.name, option.name, locale)}
                    {option.value
                      ? ` ${option.value}`
                      : option.required
                        ? ""
                        : "?"}
                  </code>
                </span>
              ))}{" "}
            {props.description}
          </>
        );
      }

      return <SlashCommand locale={locale} {...props} />;
    },
    SlashCommandTour: () => <SlashCommandTour locale={locale} />,
  };
}
