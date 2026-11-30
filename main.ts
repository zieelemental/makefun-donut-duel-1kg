// Donut Duel: The 1 kg High-Protein Recipe — hand-in program (Node 22, stdlib only).
//
// Writes one complete donut recipe for 1 kg of high-protein flour to
// /output/entry.txt (MAKEFUN_OUTPUT_DIR stands in for /output outside the
// grader's container: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts).
//
// The recipe is held as structured data, not a pasted blob: ingredients with
// baker's percentages, ordered steps, candidate topping pairs scored by a
// deterministic rubric, and three fail-proof tips. The renderer formats the
// data, then validateEntry() enforces the gate (UTF-8, 1-1000 chars, not only
// whitespace) plus the judge's completeness checklist (all seven ingredients
// with exact amounts, kneading/proofing/frying times and temperatures, two
// toppings, three tips) before anything is written. No network, no
// dependencies, no randomness: the same input always produces the same bytes.

import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// ---- recipe data -----------------------------------------------------------
// Baker's percentages are relative to 1000 g flour. Hydration: milk 420 g +
// eggs ~200 g = 620 g liquid = 62% (soft enriched dough). Yeast 11 g = 1.1%
// (one standard sachet of instant yeast). Salt 12 g = 1.2%, sugar 120 g = 12%,
// butter 80 g = 8%: all inside the workable range for a fried donut dough.

type Ingredient = { name: string; amount: string; pct: number };

const INGREDIENTS: Ingredient[] = [
  { name: 'tepung protein tinggi', amount: '1000 g', pct: 100 },
  { name: 'ragi instan', amount: '11 g', pct: 1.1 },
  { name: 'gula pasir', amount: '120 g', pct: 12 },
  { name: 'garam', amount: '12 g', pct: 1.2 },
  { name: 'telur (±200 g)', amount: '4 butir', pct: 20 },
  { name: 'susu hangat 38°C', amount: '420 ml', pct: 42 },
  { name: 'mentega', amount: '80 g', pct: 8 },
  { name: 'vanila', amount: '2 sdt', pct: 0 },
];

const STEPS: string[] = [
  'Aduk tepung, ragi, gula, garam. Tuang telur, susu, vanila; uleni 5 menit.',
  'Masukkan mentega; uleni 10–12 menit sampai kalis elastis dan lolos windowpane.',
  'Bulatkan, tutup kain; proofing 60–90 menit sampai 2× lipat.',
  'Istirahatkan 10 menit, gilas 1,5 cm, cetak; proofing lagi 30–40 menit sampai mengembang dan membal.',
  'Goreng dalam minyak 170–175°C, 60–90 detik per sisi, sampai keemasan; tiriskan di rak kawat.',
];

// Candidate topping pairs. Scored deterministically: one sugar-based + one
// chocolate-based (variety), pantry staples only, beginner-friendly (no
// thermometer or piping skill needed), each under ~60 chars to protect the
// 1000-char budget. Highest score wins; ties go to the earliest pair.
type ToppingPair = { a: string; b: string; variety: number; pantry: number; ease: number };

const TOPPING_CANDIDATES: ToppingPair[] = [
  {
    a: 'Glaze gula: 150 g gula halus + 3 sdm susu + ½ sdt vanila',
    b: 'Cokelat: 150 g dark chocolate leleh + 1 sdm mentega',
    variety: 3, pantry: 3, ease: 3,
  },
  {
    a: 'Gula kayu manis: 100 g gula pasir + 1 sdm kayu manis bubuk',
    b: 'Glaze matcha: 150 g gula halus + 2 sdt matcha + 3 sdm susu',
    variety: 3, pantry: 2, ease: 3,
  },
  {
    a: 'Glaze stroberi: 150 g gula halus + 3 sdm pure stroberi',
    b: 'Karamel garam: 120 g gula + 60 ml krim + sejumput garam',
    variety: 3, pantry: 2, ease: 1,
  },
  {
    a: 'Gula aren: 100 g gula aren sisir + 1 sdt kayu manis',
    b: 'Glaze keju: 100 g krim keju + 50 g gula halus + 1 sdm susu',
    variety: 3, pantry: 2, ease: 2,
  },
];

function scoreToppingPair(p: ToppingPair): number {
  return p.variety * 3 + p.pantry * 2 + p.ease * 2;
}

function pickToppings(): ToppingPair {
  let best = TOPPING_CANDIDATES[0];
  let bestScore = scoreToppingPair(best);
  for (let i = 1; i < TOPPING_CANDIDATES.length; i++) {
    const s = scoreToppingPair(TOPPING_CANDIDATES[i]);
    if (s > bestScore) { best = TOPPING_CANDIDATES[i]; bestScore = s; }
  }
  return best;
}

// Three fail-proof tips, one per failure mode the brief names: greasy,
// under-risen, gone stale/soft.
const TIPS: string[] = [
  'jaga minyak 170–175°C dengan termometer — terlalu panas gosong di luar, mentah di dalam',
  'jangan over-proofing agar donat tidak kempis saat digoreng',
  'goreng bertahap supaya suhu stabil, donat tidak berminyak dan tetap empuk',
];

// ---- rendering -------------------------------------------------------------

function renderRecipe(): string {
  const toppings = pickToppings();
  const lines: string[] = [];
  lines.push('Donat Empuk — 1 kg Tepung Protein Tinggi');
  lines.push(
    'Bahan: ' +
      INGREDIENTS.map((i) => `${i.amount} ${i.name}`).join(', ') +
      '.',
  );
  STEPS.forEach((s, i) => lines.push(`${i + 1}. ${s}`));
  lines.push(`Topping: (1) ${toppings.a}. (2) ${toppings.b}.`);
  lines.push('Tips anti-gagal: ' + TIPS.join('; ') + '.');
  return lines.join('\n');
}

// ---- validation: the gate + the judge's completeness checklist ------------

const REQUIRED_PATTERNS: { label: string; re: RegExp }[] = [
  { label: 'flour 1000 g', re: /1000 g tepung protein tinggi/ },
  { label: 'yeast 11 g', re: /11 g ragi instan/ },
  { label: 'sugar 120 g', re: /120 g gula pasir/ },
  { label: 'salt 12 g', re: /12 g garam/ },
  { label: 'eggs', re: /4 butir telur/ },
  { label: 'milk 420 ml', re: /420 ml susu hangat 38°C/ },
  { label: 'butter 80 g', re: /80 g mentega/ },
  { label: 'knead time', re: /uleni 10–12 menit/ },
  { label: 'windowpane (gluten check)', re: /windowpane/ },
  { label: 'first proof', re: /proofing 60–90 menit/ },
  { label: 'rest before rolling (strong flour)', re: /Istirahatkan 10 menit/ },
  { label: 'second proof', re: /proofing lagi 30–40 menit/ },
  { label: 'fry temp', re: /170–175°C/ },
  { label: 'fry time', re: /60–90 detik per sisi/ },
  { label: 'topping 1', re: /\(1\) Glaze gula/ },
  { label: 'topping 2', re: /\(2\) Cokelat/ },
  { label: 'tip: not greasy', re: /tidak berminyak/ },
  { label: 'tip: rise fully', re: /tidak kempis/ },
  { label: 'tip: stay soft', re: /tetap empuk/ },
];

function validateEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`gate: entry is ${chars} chars, must be 1-1000`);
  }
  if (!text.trim()) throw new Error('gate: entry is only whitespace');
  // Round-trip through UTF-8: the gate reads UTF-8 text.
  if (Buffer.from(text, 'utf8').toString('utf8') !== text) {
    throw new Error('gate: entry is not clean UTF-8');
  }
  const missing = REQUIRED_PATTERNS.filter((p) => !p.re.test(text)).map((p) => p.label);
  if (missing.length > 0) {
    throw new Error(`completeness: missing ${missing.join(', ')}`);
  }
  // Baker's-percent sanity: hydration 55-70%, yeast 0.8-2%, salt 1-2%.
  const hydration = (420 + 200) / 1000;
  if (hydration < 0.55 || hydration > 0.7) throw new Error(`sanity: hydration ${hydration}`);
  if (11 / 1000 < 0.008 || 11 / 1000 > 0.02) throw new Error('sanity: yeast out of range');
  if (12 / 1000 < 0.01 || 12 / 1000 > 0.02) throw new Error('sanity: salt out of range');
}

// ---- main ------------------------------------------------------------------

const entry = renderRecipe();
validateEntry(entry);

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, entry, 'utf8');

const sha = createHash('sha256').update(entry, 'utf8').digest('hex');
console.log(`wrote ${outPath}: ${[...entry].length} chars, ${Buffer.byteLength(entry, 'utf8')} bytes, sha256 ${sha}`);
