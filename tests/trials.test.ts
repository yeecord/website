import { deepStrictEqual, equal, ok } from "node:assert/strict";
import { test } from "node:test";
import {
  choose,
  first,
  loadTrial,
  opponents,
  position,
  start,
  undo,
  type Boss,
  type Move,
  type Trial,
} from "../src/components/mdx/trials/match";

const moves: Move[] = ["attack", "defend", "counter", "hatchling"];
const endings = {
  kite: { lost: 572, won: 20, cleared: 2 },
  horse: { lost: 435, won: 10, cleared: 13 },
  turtle: { lost: 11757, won: 643, cleared: 118 },
};

const solutions: Record<Boss, Move[]> = {
  kite: ["counter", "defend", "counter", "defend", "counter", "attack"],
  horse: ["defend", "counter", "defend", "counter", "attack", "counter"],
  turtle: [
    "counter",
    "defend",
    "attack",
    "defend",
    "counter",
    "attack",
    "defend",
    "counter",
    "attack",
  ],
};

for (const boss of opponents) {
  test(`The guide can play every ${boss} route exported by the bot`, async () => {
    const opening = await loadTrial(boss);
    const visited = new Set<number>();
    const results = { lost: 0, won: 0, cleared: 0 };

    function play(trial: Trial, index: number) {
      const at = position(trial);

      visited.add(index);
      equal(at, opening.positions[index]);
      equal(trial.cleared, at.forecast === "cleared");
      if (
        at.forecast === "lost" ||
        at.forecast === "won" ||
        at.forecast === "cleared"
      ) {
        results[at.forecast]++;
        for (const move of moves) {
          equal(at[move], null);
          equal(choose(trial, move), trial);
        }
        return;
      }

      ok(at.attack !== null && at.defend !== null);
      ok(at.counter === null || at.hatchling === null);
      for (const move of moves) {
        const next = at[move];
        const after = choose(trial, move);

        if (next === null) {
          equal(after, trial);
          continue;
        }
        ok(next >= 0 && next < index);
        equal(position(undo(after)), at);
        play(after, next);
      }
    }

    play(opening, opening.positions.length - 1);
    equal(visited.size, opening.positions.length);
    deepStrictEqual(results, endings[boss]);
  });

  test(`A finished ${boss} run keeps its check mark on undo and restart`, async () => {
    const trial = await loadTrial(boss);
    const result = solutions[boss].reduce(choose, trial);

    equal(position(result).forecast, "cleared");
    equal(undo(result).cleared, true);
    const replay = start(result.positions, result.cleared);

    equal(replay.cleared, true);
    equal(position(replay), position(trial));
    equal(replay.previous, undefined);
    equal(trial.cleared, false);
  });
}

test("Undo compares one alternate choice at the same turn", () => {
  const opening = first();
  const attack = choose(opening, "attack");
  const back = undo(attack);
  const alternate = choose(back, "counter");

  equal(undo(opening), opening);
  equal(position(back), position(opening));
  equal(back.previous?.position, position(attack));
  equal(choose(back, "attack").previous, undefined);
  equal(alternate.previous?.move, "attack");
  equal(alternate.comparing, true);
  equal(position(alternate).turn, position(attack).turn);
  ok(position(alternate).health > position(attack).health);
  equal(choose(alternate, "defend").previous, undefined);
});
