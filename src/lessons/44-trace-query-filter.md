---
title: Trace Querying
group: Loom & Trace
cmd: veyl trace
level: Systems
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl trace` to observe the updated solver trace.
summary: Filter recorded ticks using veyl-trace expressions.
---

### Everyday Intuition

Like SQL for time: ask which ticks changed a field without breaking a rule.

### Walkthrough

Filter recorded ticks using veyl-trace expressions. Run `veyl trace` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl trace`.

```vyl
state Balance(t) : Int = 800
constraint Floor { forall t: Balance(t) >= 200 }
branch move(x: Int) {
  send ~> Balance(t + 1) = Balance(t) - x
  stay ~> Balance(t + 1) = Balance(t)
}
fn main() { move(300) }
```
