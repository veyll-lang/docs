---
title: CI & SARIF Export
group: Under the Hood
cmd: veyl doctor
level: Systems
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl doctor` to observe the updated solver trace.
summary: Verify toolchain readiness for deterministic CI runs.
---

### Everyday Intuition

Run veyl doctor in CI to confirm solver, runtime, and hash parity.

### Walkthrough

Verify toolchain readiness for deterministic CI runs. Run `veyl doctor` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl doctor`.

```vyl
state Ready(t) : Bool = true
constraint AlwaysReady { forall t: Ready(t) }
fn main() { }
```
