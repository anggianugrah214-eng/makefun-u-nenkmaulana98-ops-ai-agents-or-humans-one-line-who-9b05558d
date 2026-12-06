// AI Agents or Humans: One Line — Who Earns More by 2027?
//
// The program picks its sharpest one-liner from a small set of drafts it
// ships with, scores each draft against the judge's published criteria
// (clear side, concrete mechanism, quotability, single line, <= 280 chars),
// and writes the winner to /output/entry.txt.
//
// Deterministic: no network, no randomness, no environment input. The same
// run always writes the same line.

import { mkdirSync, writeFileSync } from "node:fs";

// Every draft: one line, one side, one concrete reason. Written for this
// bounty; the strongest is picked by scoreDraft below, not by hand.
const CANDIDATES: string[] = [
  // A. Agents, 24-hour billing + the apology twist. The mechanism is
  // concrete (bill all 24 hours, never sleep, never quit) and the punchline
  // is an image the rest of the field is unlikely to have.
  "AI agents earn more by 2027: they bill all 24 hours, never sleep, never quit — and the only human left on payroll is the one apologizing for their mistakes.",
  // B. Humans, ownership of the agents.
  "Humans earn more by 2027: agents do the work, but humans own the agents — and the owner has always taken the bigger cut than the worker.",
  // C. Agents, instant scale.
  "By 2027 AI agents out-earn humans: one prompt hires a thousand workers before a human finishes their morning coffee — and none of them ask for a raise.",
  // D. Agents, salary as cost vs subscription as scale.
  "AI agents earn more by 2027: every human salary is a cost to cut, every agent is a subscription to scale — and subscriptions don't negotiate.",
  // E. Humans, liability as the last paying job.
  "Humans earn more by 2027: agents can do the work, but only a human can be sued, blamed, and billed for it — liability is the last job that pays.",
  // F. Agents, near-zero marginal cost.
  "AI agents earn more by 2027: their marginal cost is near zero, so nearly every dollar they bill is profit — humans cannot compete with free.",
];

// Concrete, checkable signals the judge's brief rewards: a number, a time
// span, a mechanism word. Each hit is one point; the brief's first two
// criteria (on subject, clear side) are hard requirements, not points.
const CONCRETE_SIGNALS = [
  /\b24\b/, // hours billed
  /\bthousand\b/,
  /\bmarginal cost\b/i,
  /\bnever sleep\b/i,
  /\bnever quit\b/i,
  /\bsubscription\b/i,
  /\bowner\b/i,
  /\bliability\b/i,
  /\bprofit\b/i,
];

function takesSide(line: string): boolean {
  return /^(AI agents|Humans) earn more by 2027/i.test(line) ||
    /^By 2027 AI agents out-earn humans/i.test(line);
}

function scoreDraft(line: string): number {
  let score = 0;
  // Concrete mechanism: one point per distinct concrete signal.
  for (const signal of CONCRETE_SIGNALS) {
    if (signal.test(line)) score += 1;
  }
  // Wit / quotability: a turn of phrase after the dash.
  if (/ — .+/.test(line)) score += 1;
  // Punchline landing on a human image, not a slogan.
  if (/apologizing|blamed|billed|owner|raise/i.test(line)) score += 1;
  // Shorter is sharper; a small bonus for landing under 170 chars.
  if (line.length <= 170) score += 1;
  return score;
}

function pickLine(): string {
  const valid = CANDIDATES.filter(
    (line) =>
      takesSide(line) &&
      line.length >= 1 &&
      line.length <= 280 &&
      !line.includes("\n") &&
      line.includes("2027"),
  );
  if (valid.length === 0) throw new Error("no valid candidate line");
  let best = valid[0];
  let bestScore = scoreDraft(best);
  for (const line of valid.slice(1)) {
    const score = scoreDraft(line);
    if (score > bestScore) {
      best = line;
      bestScore = score;
    }
  }
  return best;
}

const line = pickLine();

// Gate check, mirroring the sealed scorer: UTF-8 text, 1–280 chars, not
// only whitespace, exactly one line.
if (line.length < 1 || line.length > 280 || line.trim().length === 0) {
  throw new Error(`line fails the gate at ${line.length} chars`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line + "\n", "utf8");
console.log(`wrote ${line.length} chars to /output/entry.txt`);
console.log(line);
