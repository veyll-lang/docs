---
title: Diamond Convergence
group: Branching & Replay
cmd: veyl trace
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Watch two different paths converge to the same state hash.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

When two distinct paths arrive at the exact same final state, they share the same BLAKE3 state hash. Instead of duplicating work, `veyl-solver` merges them and marks the convergence with `▲ CONVERGED`.

Look at the `veyl trace` output: `adj(5)` followed by `adj(0)` produces paths that land on `Val = 15` and `Val = 10` via different arms, converging cleanly on their hashes.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state Val(t) : Int = 10
constraint NonNeg { forall t: Val(t) >= 0 }
branch adj(d: Int) {
  add ~> Val(t + 1) = Val(t) + d
  nop ~> Val(t + 1) = Val(t)
}
fn main() {
  adj(5)
  adj(0)
}
```
