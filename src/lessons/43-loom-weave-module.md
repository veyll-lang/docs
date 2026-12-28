---
title: Composing a Weave
group: Loom & Trace
cmd: veyl check
level: Systems
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Wire a verified Weave ledger module.
---

### Everyday Intuition

Weaves bundle state, constraints, and transitions into verified domain modules.

### Walkthrough

Wire a verified Weave ledger module. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Cash(t) : Int = 1000
state Debt(t) : Int = 200
invariant NetWorth { forall t: Cash(t) - Debt(t) >= 500 }
branch repay(x: Int) {
  pay ~> { Cash(t + 1) = Cash(t) - x; Debt(t + 1) = Debt(t) - x }
}
fn main() { repay(100) }
```
