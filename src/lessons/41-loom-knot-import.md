---
title: Importing a Knot
group: Loom & Trace
cmd: veyl check
level: Systems
duration: 5 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Reuse a pure constraint Knot from Veyll Loom.
---

### Everyday Intuition

A Knot packages reusable rules so every team shares the same safety floor.

### Walkthrough

Reuse a pure constraint Knot from Veyll Loom. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Escrow(t) : Int = 2500
constraint KnotNonNeg { forall t: Escrow(t) >= 0 }
branch release(v: Int) {
  pay ~> Escrow(t + 1) = Escrow(t) - v
  keep ~> Escrow(t + 1) = Escrow(t)
}
fn main() { release(500) }
```
