# Symmetry two-phase cube solver (15765B, avg 19.6 moves, 200 scrambles verified)

![score](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)
![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mlzl1426/makefun-rubiks-cube-solver/rank.svg)
![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/mlzl1426/makefun-rubiks-cube-solver/reward.svg)

Kociemba two-phase search over 6 axis/inverse variants: phase-1 IDA*
enumeration by depth with twist/flip/slice pruning tables, G1
candidates ranked by a meet-in-the-middle-strengthened phase-2 bound,
phase-2 IDA* with transposition table. Deterministic node budget
(40M), no clock reads; tables generated at startup.
