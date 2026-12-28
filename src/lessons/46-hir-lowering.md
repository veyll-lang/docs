---
title: Inspecting HIR
group: Under the Hood
cmd: veylc emit-ir
level: Systems
duration: 7 min
hint: Adjust one transition or constraint value and run `veylc emit-ir` to observe the updated solver trace.
summary: View normalized High-Level IR from veylc.
---

### Everyday Intuition

HIR strips syntax sugar so every state and constraint sits in canonical form.

### Walkthrough

View normalized High-Level IR from veylc. Run `veylc emit-ir` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veylc emit-ir`.

```vyl
state X(t) : Int = 42
constraint Pos { forall t: X(t) > 0 }
fn main() { }
```
