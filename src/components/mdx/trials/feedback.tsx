import type { TrialCopy } from "./copy";
import { position, type Boss, type Trial } from "./match";

interface FeedbackProps {
  trial: Trial;
  boss: Boss;
  t: TrialCopy;
}

const changes: ("turn" | "health" | "energy" | "boss")[] = [
  "turn",
  "health",
  "energy",
  "boss",
];

export function TrialFeedback({ trial, boss, t }: FeedbackProps) {
  const at = position(trial);
  const last = trial.history.at(-1);
  const before =
    trial.history.at(-2)?.position ??
    trial.positions[trial.positions.length - 1];
  const { previous } = trial;

  if (previous && !trial.comparing) {
    return `${t.previous}${t[previous.move]} ・ ${t.health} ${previous.position.health} ・ ${t.energy} ${previous.position.energy}`;
  }
  const ending =
    at.forecast === "cleared"
      ? t.title
      : at.attack === null
        ? t[boss].hint
        : null;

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
        {ending && <span className="basis-full">{ending}</span>}
      </span>
    );
  }
  if (ending) {
    return ending;
  }
  if (at.turn > before.turn + 1) {
    return t.recovery;
  }
  if (!last) {
    return at.counter === null ? t.defendHint : t.counterHint;
  }
  return `${t[last.move]} ・ ${t.health} ${before.health} → ${at.health} ・ ${t.energy} ${before.energy} → ${at.energy}`;
}
