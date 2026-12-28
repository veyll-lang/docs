---
title: Bounded Invariant
group: Constraints
cmd: veyl check
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Scope an invariant to ticks 0..10.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

When a rule applies to a specific phase—such as a 10-tick escrow window—you can scope it with a half-open range `forall t in 0..10:`.

Using `invariant` instead of `constraint` also marks the rule as an exported contract that travels with your module when shared via Veyll Loom.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Escrow(t) : Int = 1000
invariant NonNegEscrow { forall t in 0..10: Escrow(t) >= 0 }
branch release(amt: Int) {
  commit ~> Escrow(t + 1) = Escrow(t) - amt
  revert ~> Escrow(t + 1) = Escrow(t)
}
fn main() {
  release(600)
  release(600)
}
```
