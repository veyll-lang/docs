---
title: Commit & Revert
group: Foundations
cmd: veyl check
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Branch between committing a withdrawal and reverting it.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

Real workflows rarely follow a single straight line—operations can succeed, roll back, or retry. A `branch` block models these candidate futures explicitly using the reversible `~>` operator.

When `main()` calls `settle(400)`, the solver expands both `commit` (`1000 - 400 = 600`) and `revert` (`1000`). Both satisfy `NonNeg`, so `veyl check` reports 2 valid trajectories.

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
}
```
