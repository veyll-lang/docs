---
title: Fanout Budgeting
group: Under the Hood
cmd: veyl check
level: Systems
duration: 7 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Keep branch fanout lean across deep timelines.
---

### Everyday Intuition

Each branch splits the future; pruning early keeps the search tree tiny.

### Walkthrough

Keep branch fanout lean across deep timelines. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Step(t) : Int = 0
constraint MaxStep { forall t: Step(t) <= 4 }
branch advance() {
  one ~> Step(t + 1) = Step(t) + 1
  two ~> Step(t + 1) = Step(t) + 2
}
fn main() { advance() }
```
