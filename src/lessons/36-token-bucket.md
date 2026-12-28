---
title: Token Bucket
group: Real-World Models
cmd: veyl check
level: Core
duration: 5 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Cap burst traffic with a bounded token refill.
---

### Everyday Intuition

A bucket catches steady drips and lets short bursts pass until it empties.

### Walkthrough

Cap burst traffic with a bounded token refill. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Tokens(t) : Int = 5
constraint Bounded { forall t: Tokens(t) >= 0 && Tokens(t) <= 10 }
branch request(cost: Int) {
  allow ~> Tokens(t + 1) = Tokens(t) - cost
  refill ~> Tokens(t + 1) = if Tokens(t) + 2 > 10 { 10 } else { Tokens(t) + 2 }
}
fn main() { request(3) }
```
