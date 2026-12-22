import opening from "./rpg_trial_kite.json";

export type Boss = "kite" | "horse" | "turtle";
export const opponents: Boss[] = ["kite", "horse", "turtle"];

export type Move = "attack" | "defend" | "counter" | "hatchling";

export interface Position extends Record<Move, number | null> {
  turn: number;
  health: number;
  energy: number;
  boss: number;
  shell: number;
  forecast: string;
  power: number;
  hits: number;
}

interface Choice {
  move: Move;
  position: Position;
}

export interface Trial {
  positions: Position[];
  history: Choice[];
  previous?: Choice;
  comparing?: boolean;
  cleared: boolean;
}

export function start(positions: Position[], cleared = false): Trial {
  return { positions, history: [], cleared };
}

export function first(): Trial {
  return start(opening);
}

export async function loadTrial(boss: Boss): Promise<Trial> {
  switch (boss) {
    case "kite":
      return first();
    case "horse":
      return start((await import("./rpg_trial_horse.json")).default);
    case "turtle":
      return start((await import("./rpg_trial_turtle.json")).default);
  }
}

// The bot writes the opening last. Each move points to an earlier row, including row zero.
export function position(trial: Trial): Position {
  return (
    trial.history.at(-1)?.position ??
    trial.positions[trial.positions.length - 1]
  );
}

export function choose(trial: Trial, move: Move): Trial {
  const to = position(trial)[move];

  if (to === null) {
    return trial;
  }
  const next = trial.positions[to];
  const previous =
    trial.comparing || trial.previous?.move === move
      ? undefined
      : trial.previous;

  return {
    positions: trial.positions,
    history: [...trial.history, { move, position: next }],
    cleared: trial.cleared || next.forecast === "cleared",
    previous,
    comparing: Boolean(previous),
  };
}

export function undo(trial: Trial): Trial {
  const previous = trial.history.at(-1);

  if (!previous) {
    return trial;
  }

  return {
    ...trial,
    history: trial.history.slice(0, -1),
    previous,
    comparing: false,
  };
}
