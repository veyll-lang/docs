---
title: Zero-Edge Guard
group: Testing & Verification
cmd: veyl check
level: Core
duration: 5 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Check exact boundary equality on >= 0 rules.
---

### Everyday Intuition

Most off-by-one bugs hide right at zero; test the exact boundary.

### Walkthrough

Check exact boundary equality on >= 0 rules. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Credit(t) : Int = 100
constraint Solvent { forall t: Credit(t) >= 0 }
branch spend(x: Int) {
  exact ~> Credit(t + 1) = Credit(t) - x
}
fn main() { spend(100) }
```
