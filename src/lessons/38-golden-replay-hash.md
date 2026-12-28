---
title: Golden Hash Assert
group: Testing & Verification
cmd: veyl run
level: Core
duration: 5 min
hint: Adjust one transition or constraint value and run `veyl run` to observe the updated solver trace.
summary: Verify bit-identical trajectory hashes across runs.
---

### Everyday Intuition

Every verified run seals a deterministic BLAKE3 receipt you can compare later.

### Walkthrough

Verify bit-identical trajectory hashes across runs. Run `veyl run` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl run`.

```vyl
state Counter(t) : Int = 1
constraint Positive { forall t: Counter(t) > 0 }
branch step() {
  inc ~> Counter(t + 1) = Counter(t) + 1
}
fn main() { step() }
```
