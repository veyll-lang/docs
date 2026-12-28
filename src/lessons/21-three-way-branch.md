---
title: Three-Way Branch
group: Branching & Replay
cmd: veyl trace
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Fork into three distinct candidate actions.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

A `branch` can declare as many arms as your domain requires. Here `order` models three distinct inventory actions: `buy_one`, `buy_six`, and `restock`.

Calling `order()` twice creates `3 × 3 = 9` trajectories. Only `buy_six → buy_six` (`10 → 4 → -2`) violates `InStock` and gets pruned; all 8 remaining paths verify cleanly.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state Stock(t) : Int = 10
constraint InStock { forall t: Stock(t) >= 0 }
branch order {
  buy_one ~> Stock(t + 1) = Stock(t) - 1
  buy_six ~> Stock(t + 1) = Stock(t) - 6
  restock ~> Stock(t + 1) = Stock(t) + 5
}
fn main() {
  order()
  order()
}
```
