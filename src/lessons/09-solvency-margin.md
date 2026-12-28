---
title: Solvency Margin
group: Constraints
cmd: veyl check
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Enforce a relationship between two separate states.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

Constraints are not limited to a single variable—they can express relational invariants across multiple states simultaneously.

Here `Solvency` guarantees that `Reserve(t) - Debt(t)` never drops below a safety margin of `1000`. Borrowing `3500` brings `Debt` to `4500`, leaving a margin of only `500`, so `take` is pruned and only `hold` survives.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Reserve(t) : Int = 5000
state Debt(t) : Int = 1000
constraint Solvency { forall t: Reserve(t) - Debt(t) >= 1000 }
branch borrow(amt: Int) {
  take ~> Debt(t + 1) = Debt(t) + amt
  hold ~> Debt(t + 1) = Debt(t)
}
fn main() {
  borrow(3500)
}
```
