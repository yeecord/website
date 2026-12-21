import type { MouseEvent } from "react";
import {
  DiscordButton,
  DiscordContainer,
  DiscordRow,
  DiscordText,
  Mention,
  Timestamp,
} from "~/components/mdx/discord";
import type { Locale } from "~/i18n";
import { localized } from "~/i18n/translate";

const T = {
  "zh-tw": {
    deadline: "截止",
    details: "票數明細",
    mine: "我的選票",
    reset: "收回我的票",
  },
  "zh-cn": {
    deadline: "截止",
    details: "票数明细",
    mine: "我的选票",
    reset: "收回我的票",
  },
} satisfies Partial<Record<Locale, unknown>>;

const BAR_CELLS = 10;

export interface PollOption {
  name: string;
  votes: number;
}

export type BallotAction = number | "mine" | "withdraw";

export function PollCard({
  locale,
  title,
  creator,
  startedAgo,
  endsIn,
  options,
  selected,
  onChoose,
}: {
  locale: Locale;
  title: string;
  creator: string;
  startedAgo: string;
  endsIn: string;
  options: PollOption[];
  selected?: number | null;
  onChoose?: (button: HTMLButtonElement, action: BallotAction) => void;
}) {
  const t = localized(T, locale);
  const total = options.reduce((sum, option) => sum + option.votes, 0);

  function choose(action: BallotAction) {
    if (onChoose) {
      return (event: MouseEvent<HTMLButtonElement>) =>
        onChoose(event.currentTarget, action);
    }
  }

  return (
    <DiscordContainer accent className="w-68 max-w-full">
      <DiscordText>
        <h2>{title}</h2>
        <small>
          {total} 票 · <Mention>@{creator}</Mention> ·{" "}
          <Timestamp>{startedAgo}</Timestamp>
        </small>
        <small>
          <Timestamp>{endsIn}</Timestamp>
          {t.deadline}
        </small>
      </DiscordText>
      {Array.from({ length: Math.ceil(options.length / 2) }, (_, pair) => (
        <DiscordRow key={pair}>
          {options.slice(pair * 2, pair * 2 + 2).map((option, i) => {
            const index = pair * 2 + i;

            return (
              <DiscordButton
                key={option.name}
                selected={onChoose ? selected === index : undefined}
                onClick={choose(index)}
              >
                {option.name} · {option.votes} 票
              </DiscordButton>
            );
          })}
        </DiscordRow>
      ))}
      {total > 0 ? (
        <details>
          <summary className="cursor-pointer rounded-sm py-1 font-medium focus-visible:outline-2">
            {t.details}
          </summary>
          <div className="mt-1 grid gap-1">
            {options.map((option) => (
              <div
                className="flex flex-wrap items-baseline gap-x-2"
                key={option.name}
              >
                <strong>{option.name}</strong>
                <code>{meter(option.votes, total)}</code>
                <span className="tabular-nums">
                  {option.votes} 票 · {percent(option.votes, total)}
                </span>
              </div>
            ))}
          </div>
        </details>
      ) : null}
      <DiscordRow>
        <DiscordButton emoji="clipboard" onClick={choose("mine")}>
          {t.mine}
        </DiscordButton>
        <DiscordButton onClick={choose("withdraw")}>{t.reset}</DiscordButton>
      </DiscordRow>
    </DiscordContainer>
  );
}

function meter(votes: number, total: number) {
  const filled = total > 0 ? Math.round((votes / total) * BAR_CELLS) : 0;

  return "█".repeat(filled) + "░".repeat(BAR_CELLS - filled);
}

function percent(votes: number, total: number) {
  const fraction = total > 0 ? votes / total : 0;

  return `${Math.round(fraction * 1000) / 10}%`;
}
