---
title: Pruning Overdraw
group: Foundations
cmd: veyl check
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Watch the solver prune a second withdrawal that would go negative.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

Calling `settle(400)` followed by `settle(900)` creates `2 × 2 = 4` possible timelines. If both withdrawals commit, the balance drops to `-300` at `t = 02`.

Notice how `veyl check` handles this: it does not crash at runtime—it stamps the overdraw path `✕ PRUNED` before execution and keeps only the 3 safe trajectories.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}
fn main() {
  settle(400)
  settle(900)
}
```
