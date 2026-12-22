import { equal } from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { trialCopy } from "../src/components/mdx/trials/copy";
import { TrialFeedback } from "../src/components/mdx/trials/feedback";
import {
  choose,
  first,
  position,
  undo,
  type Move,
} from "../src/components/mdx/trials/match";

function retry(route: Move[], alternate: Move, forecast: string) {
  const trial = choose(undo(route.reduce(choose, first())), alternate);

  equal(position(trial).forecast, forecast);
  return renderToStaticMarkup(
    <TrialFeedback trial={trial} boss="kite" t={trialCopy["zh-tw"]} />,
  );
}

test("A different final move shows the stat changes and the outcome together", () => {
  const last: Move[] = ["counter", "attack", "counter", "attack"];
  const results = [
    retry([...last, "attack"], "counter", "cleared"),
    retry([...last, "counter"], "attack", "lost"),
    retry(
      ["counter", "attack", "counter", "defend", "counter", "defend"],
      "attack",
      "won",
    ),
  ];

  equal(
    results.join("\n"),
    readFileSync("tests/fixtures/trial-endings.txt", "utf8").trim(),
  );
});

test("Undo shows the extra turn spent recovering in either direction", () => {
  const last: Move[] = ["counter", "defend", "counter"];
  const results = [
    retry([...last, "attack"], "defend", "dive"),
    retry([...last, "defend"], "attack", "dive"),
  ];

  equal(
    results.join("\n"),
    readFileSync("tests/fixtures/trial-recovery.txt", "utf8").trim(),
  );
});
