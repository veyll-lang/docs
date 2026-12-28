---
title: Bounded Loops
group: Types & Logic
cmd: veyl check
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Repeat a branch deterministically with for i in 0..3.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

To guarantee every program terminates in finite time, Veyll uses bounded range loops (`for i in 0..3`) rather than unbounded `while` loops.

Here the loop calls `release(400)` three times (`2^3 = 8` paths). Any path that commits all three (`-200`) is pruned at `t = 03`, while paths with at most two commits survive.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch release(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}
fn main() {
  for i in 0..3 {
    release(400)
  }
}
```
