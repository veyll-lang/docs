---
title: Using a Strand
group: Loom & Trace
cmd: veyl check
level: Systems
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Compose a time-aware Strand structure.
---

### Everyday Intuition

Strands provide reversible queues, maps, and quorum counters out of the box.

### Walkthrough

Compose a time-aware Strand structure. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Votes(t) : Int = 2
constraint QuorumCap { forall t: Votes(t) >= 0 && Votes(t) <= 5 }
branch cast() {
  yes ~> Votes(t + 1) = Votes(t) + 1
  abstain ~> Votes(t + 1) = Votes(t)
}
fn main() { cast() }
```
