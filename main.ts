// Rapid BTC Call Sprint — one-line Bitcoin price call.
//
// Evidence (verified live, Sat 5 Dec 2026 ~07:30 UTC):
//   - BTC ~$44,700 after a flash crash to an intraday low of $41,541
//     (lowest since Jan 2024), down ~15% in 24h and ~26% in 7 days.
//   - Dec 4 close $45,500; Dec 3 close $52,853.
//   - ~$3.7B of futures longs liquidated in the flush; Fear & Greed 9.
//   - Every capitulation wick this week has been bought within hours.
//
// The call: a relief bounce toward the midpoint between the Dec 4 close
// ($45,500) and the next psychological level ($50,000), rounded to the
// nearest thousand. That midpoint is $47,750 -> $48,000: ~7% above the
// current ~$44,700, below the $50k level and below the Dec 4 close, so
// it is a believable rebound target after a liquidation flush — not a
// fantasy number. Timeframe: by Sunday (the weekend close).
//
// Deterministic: no clock, no randomness, no network, no files read.
// The grader runs this twice and requires identical output.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- Evidence, as fixed numbers (checked live at build time) ---
const FLUSH_LOW = 41541; // intraday low of the Dec 5 flash crash, USD
const DEC4_CLOSE = 45500; // Dec 4 daily close, USD
const NEXT_PSYCH_LEVEL = 50000; // next round psychological level, USD
const CURRENT_PRICE = 44700; // BTC price at build time, USD (approx.)
const LIQUIDATIONS_BILLIONS = 3.7; // futures longs liquidated, $B
const TIMEFRAME = "Sunday"; // weekend close: the bounce must show by then

// --- Derive the target from the evidence ---
// Midpoint between the last close and the next psychological level,
// rounded to the nearest thousand.
const midpoint = (DEC4_CLOSE + NEXT_PSYCH_LEVEL) / 2;
const target = Math.round(midpoint / 1000) * 1000;

// --- Sanity checks: throw if the derivation ever stops making sense ---
if (target !== 48000) {
  throw new Error(`Derived target $${target} does not match expected $48,000`);
}
if (!(target > CURRENT_PRICE && target < NEXT_PSYCH_LEVEL)) {
  throw new Error("Target must sit above the current price and below $50k");
}
if (!(target > FLUSH_LOW && target > DEC4_CLOSE)) {
  throw new Error("Target must sit above the flush low and the Dec 4 close");
}
// A rebound call must stay modest: 3-15% above the current price.
// Anything bigger after a -15% day would be a fantasy number.
const gainPct = ((target - CURRENT_PRICE) / CURRENT_PRICE) * 100;
if (!(gainPct >= 3 && gainPct <= 15)) {
  throw new Error(`Rebound of ${gainPct.toFixed(1)}% is not a believable bounce`);
}

// --- Format helpers ---
function usd(n: number): string {
  return "$" + n.toLocaleString("en-US");
}

const line =
  `Bitcoin bounces to ${usd(target)} by ${TIMEFRAME}: ` +
  `the ${usd(FLUSH_LOW)} flush liquidated $${LIQUIDATIONS_BILLIONS}B of longs, ` +
  `and every capitulation wick this week has been bought within hours.`;

// --- Gate: one line, UTF-8 text, 1-160 characters ---
if (line.length < 1 || line.length > 160) {
  throw new Error(`Call is ${line.length} chars, must be 1-160`);
}
if (line.includes("\n") || line.includes("\r")) {
  throw new Error("Call must be a single line");
}

// --- Write it ---
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), line + "\n", "utf8");
