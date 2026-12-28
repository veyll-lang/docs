---
title: Deterministic Run
group: Foundations
cmd: veyl run
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl run` to watch how the solver reacts.
summary: Run all valid timelines and inspect their BLAKE3 state hashes.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

While `veyl check` verifies constraints, `veyl run` executes every surviving timeline deterministically and prints its 256-bit BLAKE3 state hash.

Because Veyll uses ordered collections (`BTreeMap` / `BTreeSet`) and forbids ambient randomness, running this program on Linux, macOS, or Windows always produces the exact same hash.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl run`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 500
constraint NonNeg { forall t: Balance(t) >= 0 }
branch spend(n: Int) {
  pay  ~> Balance(t + 1) = Balance(t) - n
  skip ~> Balance(t + 1) = Balance(t)
}
fn main() {
  spend(200)
}
```
