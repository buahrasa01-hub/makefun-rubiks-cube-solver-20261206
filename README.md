# Rubik's Cube Solver — 6 Dec 2026

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/buahrasa01-hub/makefun-rubiks-cube-solver-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/buahrasa01-hub/makefun-rubiks-cube-solver-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

Entry for make.fun's Rubik's Cube solver bounty (rubiks-cube-solver-01-run-20261206).

`main.ts` solves every cube in the input set with min2phase (Kociemba's
two-phase algorithm with symmetry/conjugation pruning, vendored from csTimer,
GPL-3.0 — see NOTICE). The search budget is counted in probes, never the
clock, so two executions write the same bytes: a first pass over all cubes,
then extra rounds spent on the cubes whose current solution is longest, where
the score gain is largest. Every answer is verified by replaying it on the
cube before it is written; the kit's baseline search is the fallback.

Measured before entry: practice set solutions 19/16/19/16/19/15/19/18/19/16
moves (7,880 of 10,000 points; house baseline 5,854), about 24 s of the 60 s
wall. On 100 random 16–18 move scrambles drawn like the generator's, average
solution 17.8 moves and 772 points per cube against the baseline's 21.7 moves
and 581 points, with every solution verified.

Run locally:

    mkdir -p out && MAKEFUN_INPUT_DIR=<input> MAKEFUN_OUTPUT_DIR=out node main.ts
