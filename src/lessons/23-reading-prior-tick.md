---
title: Reading Prior Tick
group: Branching & Replay
cmd: veyl run
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl run` to watch how the solver reacts.
summary: Inspect step-by-step progression across multiple calls.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Every call to a `branch` or `transition` in `main()` advances the global tick counter by `1`. Here `walk(10)` moves `Pos` from `0` to `10` at `t = 1`, and `walk(15)` moves `Pos` from `10` to `25` at `t = 2`.

Run `veyl run` to see the final state hash, or type `veyl trace` in `veyl-sh` to see each tick's exact transition.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl run`, and inspect the diagnostic output and timeline hash.

```vyl
state Pos(t) : Int = 0
branch walk(d: Int) {
  move ~> Pos(t + 1) = Pos(t) + d
}
fn main() {
  walk(10)
  walk(15)
}
```
