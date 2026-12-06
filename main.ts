// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261206.
//
// Strategy (deterministic: probe/node counts only, never the clock, so two
// executions write the same bytes):
//   1. min2phase (csTimer's implementation of Herbert Kociemba's two-phase
//      algorithm with symmetry/conjugation pruning, GPL-3.0, see NOTICE)
//      searches every cube with a first probe budget.
//   2. The remaining probe budget is then spent in rounds on the cubes whose
//      current solution is longest, because those have the most score to gain
//      (points fall with the square of par/moves). Cubes already at 16 moves
//      or fewer are left alone until every longer cube has had a round.
//   3. Every answer is verified by replaying it on the cube (cube.mjs, the
//      kit's own cubie model). If verification ever failed, the house
//      baseline two-phase search (twophase.mjs) answers instead, so an
//      instance is never left unsolved.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { Cube, moveName, parseMoves } from './cube.mjs';
import { initTables, solve as baselineSolve } from './twophase.mjs';

const require = createRequire(import.meta.url);
const min2phase = require('./min2phase.js');

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Probe budget: one probe is one phase-2 entry in min2phase's search.
// Measured on the practice set, ~10k probes per cube take ~0.75 s; the whole
// set below (first pass + rounds) is ~300k probes, about 23 s locally,
// inside the 60 s wall with headroom for a slower grader CPU.
const FIRST_PROBE = 4000;
const ROUND_PROBE = 5000;
const PROBE_CAP = 330000;

min2phase.initFull();

type Entry = {
  id: string;
  facelets: string;
  search: any;
  best: string;
  bestLen: number;
};

const entries: Entry[] = [];
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const search = new min2phase.Search();
  const sol: string = search.solution(facelets, 21, FIRST_PROBE, FIRST_PROBE);
  const moves = parseMoves(sol);
  entries.push({
    id,
    facelets,
    search,
    best: moves ? moves.map(moveName).join(' ') : '',
    bestLen: moves ? moves.length : 99,
  });
}

let spent = FIRST_PROBE * entries.length;
while (spent < PROBE_CAP) {
  // Longest current solution first; ties keep input order (stable sort).
  const order = [...entries].sort((a, b) => b.bestLen - a.bestLen);
  if (order[0].bestLen <= 16) break;
  for (const e of order) {
    if (e.bestLen <= 16 || spent >= PROBE_CAP) continue;
    spent += ROUND_PROBE;
    const sol: string = e.search.next(ROUND_PROBE, ROUND_PROBE);
    const moves = parseMoves(sol);
    if (moves && moves.length < e.bestLen) {
      e.best = moves.map(moveName).join(' ');
      e.bestLen = moves.length;
    }
  }
}

let baselineReady = false;
for (const e of entries) {
  let answer = e.best;
  const cube = Cube.fromFacelets(e.facelets);
  const moves = parseMoves(answer);
  if (!cube || !moves || !cube.apply(moves).isSolved()) {
    // Never expected; the house baseline answers rather than leaving the
    // instance unsolved.
    if (!baselineReady) {
      initTables();
      baselineReady = true;
    }
    const fresh = Cube.fromFacelets(e.facelets);
    const r = fresh ? baselineSolve(fresh, { maxLength: 22, first: true }) : { moves: null };
    answer = (r.moves ?? []).map(moveName).join(' ');
  }
  mkdirSync(join(O, e.id), { recursive: true });
  writeFileSync(join(O, e.id, 'solution.txt'), answer + '\n');
}
