# Rubik's Cube solver

[![make.fun bounty](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mlzl1426/makefun-rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mlzl1426/makefun-rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

A Kociemba two-phase solver pushed toward optimal move counts, built for
the make.fun bounty above. One program (`main.ts`, Node 22, no
dependencies) reads every instance under `$MAKEFUN_INPUT_DIR` (default
`/input`) and writes `solution.txt` per instance under
`$MAKEFUN_OUTPUT_DIR` (default `/output`).

## Approach

- Cubie model with generated move tables for the phase-1 coordinates
  (twist, flip, UD-slice) and phase-2 coordinates (corner permutation,
  UD-edge permutation, slice-edge permutation).
- Pruning tables: twist/flip/slice projections, corner and edge
  phase-2 projections, and three 4-edge pattern databases that bound
  the total two-phase length from below.
- Phase 1 is enumerated at increasing depth; each subgroup leaf is
  finished with an optimal phase-2 search (meet-in-the-middle: a
  breadth-first table covers the last 8 moves).
- The search runs on 48 conjugates of the cube (12 rotations, each
  optionally mirrored and inverted) against one shared best length.
  A second pass redistributes a shared node pool toward the cubes
  furthest above their root lower bound, and a window optimiser then
  tries to replace windows of each solution with shorter equivalents.
- All effort is budgeted in visited nodes, never by the clock, so two
  runs on the same input write identical bytes. A plain first solution
  is always found before the improvement search starts.

## Results

- Practice set (10 instances): score 700,906 / 1,000,000, average
  19.2 moves against par 14–16.
- Self-built set: 200 random 16–18 move scrambles in 20 sets of 10,
  all 200 solved, average 18.7 moves (estimated score 724,089 on the
  same formula); two runs on the same set produced identical bytes.
