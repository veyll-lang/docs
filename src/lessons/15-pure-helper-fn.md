---
title: Pure Helper Function
group: Types & Logic
cmd: veyl run
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl run` to watch how the solver reacts.
summary: Factor out a fee calculation into a pure fn.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Helper functions declared with `fn` are strictly pure: they compute values from their explicit parameters and cannot implicitly read or mutate `state`.

This keeps business formulas—like `fee(amt)`—easy to reason about and reuse inside any `branch` expression. Here `pay(200)` deducts `200 + 20 = 220`, leaving `780`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl run`, and inspect the diagnostic output and timeline hash.

```vyl
fn fee(amt: Int) : Int {
  return amt / 10
}
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch pay(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt - fee(amt)
}
fn main() {
  pay(200)
}
```
