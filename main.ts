// One Word Monday — make.fun bounty u-aldy998-one-word-monday-5ee29a92
//
// The program scores a pool of candidate words against the house judge's
// five criteria, in the judge's own order, and writes the top scorer —
// exactly that word, no trailing newline — to
// $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Deterministic: no randomness, no network, no clock, no input files.
// The same run always writes the same word.
//
// HOW THE WORD WAS CHOSEN (research first, per the standing rule)
// ---------------------------------------------------------------
// The judge compares two one-word entries and weighs, in order:
//   1. a single word/emoji describing the entrant's Monday;
//   2. lands a feeling a Monday really has, recognised at once;
//   3. fresh, not the first obvious word anyone would reach for;
//   4. wit or warmth, more than a flat label;
//   5. works alone, with no explanation.
// So the winning word has to be a *state* a Monday morning really puts
// you in, named by its sharper second word rather than the first word
// everyone reaches for. That is the whole design of the pool below:
//   - state words (groggy, bleary) — what Monday morning *is*;
//   - sound words (sigh, groan, yawn) — what Monday morning *does*;
//   - effort metaphors (trudge, uphill, headwind, slog, stumble) —
//     the week ahead as a slope to climb;
//   - modern metaphors (buffering, inbox) — Monday in today's language;
//   - warm words (warmup, thaw, rusty) — easing back in after the
//     weekend, with the wit carried by the metaphor itself.
// An interjection (ugh, meh, oof) was considered and rejected: it is a
// reaction to Monday, not a description of it, and it reads as
// low-effort to a judge. An emoji was considered and rejected: a word
// carries wit and warmth through meaning, where a single emoji can only
// gesture at a feeling, and an emoji is far more likely to be
// byte-identical to another entrant's (shared rate, earlier receipt
// places above its copies).
//
// Words already used in the field or too obvious to win were excluded
// BEFORE scoring (see EXCLUDED): the 50 most recent submissions listed
// in the brief, the sibling contest's winner "Ignis", and the obvious
// first words (Monday, tired, coffee, blues, alarm, weekend, dread,
// grind). A word that cannot be fresh cannot win, so it never enters
// the pool.
//
// SCORING
// Each candidate carries one score per criterion, 0-10, with a note
// saying why. Weights follow the judge's order: 5, 4, 3, 2, 1.
// Ties break toward the shorter word (fewer bytes wins the judge's own
// byte tie-break), then alphabetically — fully deterministic.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Weights in the judge's own order: criterion 1 matters most.
const WEIGHTS = [5, 4, 3, 2, 1] as const;

// [c1 single word about Monday, c2 instant Monday feeling,
//  c3 fresh, c4 wit or warmth, c5 works alone]
type Candidate = { word: string; scores: [number, number, number, number, number]; note: string };

const CANDIDATES: Candidate[] = [
  { word: "groggy", scores: [9, 9, 8, 7, 9], note: "The canonical Monday-morning state: whole-body, half-awake. Sharper second word where 'tired' is the obvious first. The word sounds groggy — the gr- growl inside fog — which is its wit; it is sympathetic, not flat." },
  { word: "trudge", scores: [9, 8, 8, 7, 9], note: "Trudging into the week: the Monday walk itself. Onomatopoeic — trudge sounds like trudging — and fresh, but a trudge can be any reluctant walk, so it is a half-step less Monday than groggy." },
  { word: "buffering", scores: [8, 8, 9, 8, 8], note: "The modern groggy: your brain is still buffering on Monday morning. Very fresh and funny, but it asks the judge for one small metaphorical step (buffering what?), where groggy needs none." },
  { word: "uphill", scores: [9, 8, 8, 6, 9], note: "The week ahead is uphill: clean, instantly felt, fresh. But it describes the week's shape more than Monday's feeling, and it carries little wit or warmth." },
  { word: "groan", scores: [8, 9, 7, 7, 9], note: "The Monday groan: vocal, funny, instantly recognised. But it is a sound Monday makes, not the state Monday puts you in, and it leans on the same ground as the taken 'snooze'/'hangover' family of morning complaints." },
  { word: "headwind", scores: [8, 8, 9, 6, 9], note: "Wind in your face all week: vivid resistance, very fresh. But it is a weather metaphor that needs a beat to land as Monday, and it has no warmth." },
  { word: "stumble", scores: [8, 8, 8, 7, 9], note: "Tripping into the week: vivid, funny image. Slightly weaker on instant recognition than groggy — a stumble can happen any day — and it is a moment, not a morning." },
  { word: "warmup", scores: [8, 8, 7, 8, 9], note: "Monday as the week's warm-up: warm in both senses, encouraging, with a sports metaphor for wit. But a warm-up can be any start, so it is less Monday-specific than the state words." },
  { word: "thaw", scores: [8, 7, 9, 8, 8], note: "Thawing out of the weekend freeze: warm, witty, very fresh, and only 4 letters. But it asks the judge to supply the freeze metaphor, and alone it can read as weather." },
  { word: "rusty", scores: [8, 7, 8, 8, 8], note: "Shaking off the weekend's rust: funny, sympathetic, fresh. Needs the 'out of practice' link, and alone it can read as being about a bicycle rather than a morning." },
  { word: "sigh", scores: [8, 9, 7, 6, 9], note: "The Monday sigh: universal, deadpan, minimal. But its minimalism is also its limit — a sigh is a flat reaction, with little wit beyond the deadpan, and it says less than a state word." },
  { word: "bleary", scores: [8, 8, 8, 7, 8], note: "Bleary-eyed Monday: vivid and specific. But it is eyes-only, where groggy is the whole body, so it lands a narrower feeling." },
  { word: "slog", scores: [8, 8, 8, 5, 9], note: "Monday is a slog: blunt, punchy, fresh. But it is blunt to a fault — a flat label for hard work, with the least wit or warmth in the pool." },
  { word: "yawn", scores: [8, 8, 6, 6, 9], note: "Monday is a yawn: deadpan and instantly felt. But 'yawn' is a common word, so it is the least fresh of the sound words, and it is flat." },
  { word: "inbox", scores: [8, 7, 8, 6, 9], note: "The Monday inbox avalanche: sharp and modern. But it is an office worker's Monday, not everyone's, and it names a pile of work rather than a feeling." },
  { word: "again", scores: [7, 7, 8, 7, 7], note: "'Here we go again' in one word: deadpan minimalism. But alone it leans on implied context — again what? — so it is the weakest in the pool at working alone." },
  { word: "foggy", scores: [8, 7, 7, 6, 8], note: "Monday brain fog: instantly the hazy head. But 'foggy' is a common weather word, so it is less fresh than groggy, and alone it can read as being about the sky rather than a morning." },
  { word: "dayone", scores: [8, 7, 7, 7, 9], note: "Monday as day one of the week: positive, fresh-start energy. But it names Monday's position in the week, not the feeling of living it, so it lands less instantly than a state word." },
];

// Excluded before scoring, with the reason each never entered the pool.
const EXCLUDED: Array<[string, string]> = [
  ["alarmageddon", "already submitted (recent 50)"],
  ["blithe", "already submitted (recent 50)"],
  ["dreadline", "already submitted (recent 50)"],
  ["groundhog", "already submitted (recent 50)"],
  ["hangover", "already submitted (recent 50)"],
  ["honest", "already submitted (recent 50)"],
  ["jetlag", "already submitted (recent 50)"],
  ["lucid", "already submitted (recent 50)"],
  ["melting", "already submitted (recent 50)"],
  ["mindful", "already submitted (recent 50)"],
  ["modern", "already submitted (recent 50)"],
  ["mondaze", "already submitted (recent 50)"],
  ["mondrag", "already submitted (recent 50)"],
  ["placid", "already submitted (recent 50)"],
  ["proper", "already submitted (recent 50)"],
  ["reboot", "already submitted (recent 50)"],
  ["rerun", "already submitted (recent 50)"],
  ["sisyphus", "already submitted (recent 50)"],
  ["snooze", "already submitted (recent 50)"],
  ["sputter", "already submitted (recent 50)"],
  ["uncaffeinated", "already submitted (recent 50)"],
  ["unpause", "already submitted (recent 50)"],
  ["unsubscribe", "already submitted (recent 50)"],
  ["whiplash", "already submitted (recent 50)"],
  ["fleet", "already submitted (recent 50)"],
  ["firm", "already submitted (recent 50)"],
  ["immense", "already submitted (recent 50)"],
  ["incisive", "already submitted (recent 50)"],
  ["re-entry", "already submitted (recent 50)"],
  ["Ignis", "sibling contest's winner"],
  ["Monday", "the obvious first word"],
  ["tired", "the obvious first word"],
  ["coffee", "the obvious first word"],
  ["blues", "the obvious first word"],
  ["alarm", "the obvious first word"],
  ["weekend", "the obvious first word"],
  ["dread", "the obvious first word"],
  ["grind", "the obvious first word"],
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

function byteLength(word: string): number {
  return Buffer.byteLength(word, "utf8");
}

// Gate: the entry the judge will see must be UTF-8, 1-16 characters,
// a single word, not only whitespace.
function gateCheck(word: string): void {
  const chars = [...word].length;
  if (chars < 1 || chars > 16) throw new Error(`gate: ${chars} chars, need 1-16`);
  if (!/^\S+$/.test(word)) throw new Error("gate: entry must be a single word");
  // Round-trip through UTF-8 to prove it is valid UTF-8.
  if (Buffer.from(word, "utf8").toString("utf8") !== word) {
    throw new Error("gate: entry is not valid UTF-8");
  }
}

function main(): void {
  // Every score must be a documented 0-10 judgement; a typo here would
  // silently rig the result, so validate the table before using it.
  for (const c of CANDIDATES) {
    if (c.scores.length !== WEIGHTS.length) {
      throw new Error(`pool error: ${c.word} has ${c.scores.length} scores, need ${WEIGHTS.length}`);
    }
    for (const s of c.scores) {
      if (!Number.isInteger(s) || s < 0 || s > 10) {
        throw new Error(`pool error: ${c.word} has an out-of-range score: ${s}`);
      }
    }
    gateCheck(c.word); // every candidate must itself be a gate-valid entry
  }

  // No excluded word may sneak into the pool.
  const excluded = new Set(EXCLUDED.map(([w]) => w.toLowerCase()));
  for (const c of CANDIDATES) {
    if (excluded.has(c.word.toLowerCase())) {
      throw new Error(`pool error: excluded word in pool: ${c.word}`);
    }
  }

  const ranked = [...CANDIDATES]
    .map((c) => ({ ...c, total: total(c) }))
    .sort(
      (a, b) =>
        b.total - a.total ||
        byteLength(a.word) - byteLength(b.word) ||
        (a.word < b.word ? -1 : a.word > b.word ? 1 : 0),
    );

  console.log("One Word Monday — scored pool (weights 5-4-3-2-1, max 150):");
  for (const c of ranked) {
    console.log(`  ${String(c.total).padStart(3)}  ${c.word}  [${c.scores.join(", ")}]`);
  }

  const winner = ranked[0];
  const runnerUp = ranked[1];
  console.log(`Winner: ${winner.word} (${winner.total}) — ${winner.note}`);
  console.log(`Margin over runner-up ${runnerUp.word} (${runnerUp.total}): ${winner.total - runnerUp.total} points`);
  gateCheck(winner.word);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.word, "utf8"); // no trailing newline: fewer bytes wins the byte tie-break

  // Read back and verify the file holds exactly the word.
  const back = readFileSync(outPath, "utf8");
  if (back !== winner.word) throw new Error(`verify: file holds ${JSON.stringify(back)}, expected ${JSON.stringify(winner.word)}`);
  console.log(`Wrote ${outPath}: ${JSON.stringify(back)} (${byteLength(back)} bytes)`);
}

main();
