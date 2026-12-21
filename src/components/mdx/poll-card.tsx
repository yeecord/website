import type { MouseEvent } from "react";
import {
  DiscordButton,
  DiscordContainer,
  DiscordRow,
  DiscordSection,
  DiscordText,
  Mention,
  Timestamp,
} from "~/components/mdx/discord";
import { DiscordActions } from "~/components/mdx/discord-actions";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";

const T = {
  "zh-tw": {
    deadline: "截止",
    details: "票數明細",
    actions: "投票選單",
    end: "結束投票",
    mine: "我的選票",
    reset: "收回我的票",
  },
  "zh-cn": {
    deadline: "截止",
    details: "票数明细",
    actions: "投票菜单",
    end: "结束投票",
    mine: "我的选票",
    reset: "收回我的票",
  },
} satisfies Partial<Record<Locale, unknown>>;

const colours = ["#9aa7ff", "#6ecbbd", "#f0b578"];

export interface PollOption {
  name: string;
  votes: number;
}

export type BallotAction = number | "mine" | "withdraw" | "details" | "end";

export function PollCard({
  locale,
  title,
  creator,
  endsIn,
  options,
  selected,
  onChoose,
}: {
  locale: Locale;
  title: string;
  creator: string;
  endsIn: string;
  options: PollOption[];
  selected?: number | null;
  onChoose?: (button: HTMLButtonElement, action: BallotAction) => void;
}) {
  const t = localized(T, locale);
  const total = options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <DiscordContainer
      accent
      className="@container w-[22rem] max-w-full gap-3 p-3 @xs:p-4"
    >
      <DiscordSection
        accessory={
          onChoose ? (
            <DiscordActions
              label={t.actions}
              actions={[
                {
                  label: t.mine,
                  emoji: "clipboard",
                  onPick: (trigger) => onChoose(trigger, "mine"),
                },
                {
                  label: t.reset,
                  emoji: "cross",
                  onPick: (trigger) => onChoose(trigger, "withdraw"),
                },
                {
                  label: t.details,
                  emoji: "eyes",
                  onPick: (trigger) => onChoose(trigger, "details"),
                },
                {
                  label: t.end,
                  emoji: "stop",
                  danger: true,
                  onPick: (trigger) => onChoose(trigger, "end"),
                },
              ]}
            />
          ) : (
            <DiscordButton className="min-w-0! px-2!">⋯</DiscordButton>
          )
        }
      >
        <DiscordText>
          <h2 className="text-lg! @xs:text-xl!">{title}</h2>
          <small>
            {total} 票 ·{" "}
            <span className="whitespace-nowrap">
              <Timestamp>{endsIn}</Timestamp> {t.deadline}
            </span>{" "}
            · <Mention>@{creator}</Mention>
          </small>
        </DiscordText>
      </DiscordSection>
      <div
        role="group"
        aria-label={t.details}
        className="grid gap-2 tabular-nums"
      >
        <div className="grid auto-cols-fr grid-flow-col gap-1">
          {options.map(({ name, votes }, index) => (
            <div key={name} className="grid content-start gap-1">
              <span className="flex items-center gap-1 text-xs font-medium @xs:text-sm">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-[3px]"
                  style={{ backgroundColor: colours[index] }}
                />
                {name}
              </span>
              <div className="flex flex-col items-start gap-x-1 @min-[17rem]:flex-row @min-[17rem]:items-baseline">
                <strong className="text-base leading-tight font-bold tracking-tight text-discord-strong @xs:text-xl">
                  {percent(votes, total)}
                </strong>
                <span className="text-xs whitespace-nowrap text-discord-subtle">
                  {votes} 票
                </span>
              </div>
            </div>
          ))}
        </div>
        <div
          className="flex h-2 gap-0.5 empty:rounded-sm empty:bg-discord-selected"
          aria-hidden="true"
        >
          {options.map(({ name, votes }, index) =>
            votes > 0 ? (
              <span
                key={name}
                className="rounded-[3px]"
                style={{ backgroundColor: colours[index], flexGrow: votes }}
              />
            ) : null,
          )}
        </div>
      </div>
      <DiscordRow>
        {options.map(({ name }, index) => (
          <DiscordButton
            key={name}
            className="min-w-0! flex-1 px-1! @xs:min-w-15! @xs:flex-none @xs:px-2!"
            selected={onChoose ? selected === index : undefined}
            onClick={
              onChoose
                ? (event: MouseEvent<HTMLButtonElement>) =>
                    onChoose(event.currentTarget, index)
                : undefined
            }
          >
            {name}
          </DiscordButton>
        ))}
      </DiscordRow>
    </DiscordContainer>
  );
}

export function PollDetails({ options }: { options: PollOption[] }) {
  const total = options.reduce((sum, option) => sum + option.votes, 0);

  return (
    <DiscordContainer accent>
      <DiscordText>
        {options.map(({ name, votes }) => (
          <p key={name}>
            <strong>{name}</strong>　{votes} 票 · {percent(votes, total)}
          </p>
        ))}
      </DiscordText>
    </DiscordContainer>
  );
}

function percent(votes: number, total: number) {
  const fraction = total > 0 ? votes / total : 0;

  return `${Math.round(fraction * 1000) / 10}%`;
}
