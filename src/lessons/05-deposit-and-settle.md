---
title: Deposit & Settle
group: Foundations
cmd: veyl trace
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Combine two branches and inspect the ASCII trace graph.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

This lesson combines `settle` and `deposit` across three ticks (`t = 0 → t = 03`), producing `8` candidate paths. Three paths drop below zero and are pruned; five survive.

Notice in the `veyl trace` output that two different valid paths (`commit → commit → revert` and `revert → revert → revert`) both end at `Balance = 1000` and merge with `▲ CONVERGED`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}
branch deposit(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) + amount
  revert ~> Balance(t + 1) = Balance(t)
}
fn main() {
  settle(400)
  deposit(400)
  settle(1200)
}
```
