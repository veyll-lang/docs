---
title: Inspecting MIR
group: Under the Hood
cmd: veylc emit-mir
level: Systems
duration: 7 min
hint: Adjust one transition or constraint value and run `veylc emit-mir` to observe the updated solver trace.
summary: Inspect Mid-Level transition blocks and SSA frames.
---

### Everyday Intuition

MIR shows the exact state deltas generated for each reversible ~> edge.

### Walkthrough

Inspect Mid-Level transition blocks and SSA frames. Run `veylc emit-mir` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veylc emit-mir`.

```vyl
state Y(t) : Int = 10
branch bump() { add ~> Y(t + 1) = Y(t) + 5 }
fn main() { bump() }
```
