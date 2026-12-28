---
title: Circuit Breaker
group: Real-World Models
cmd: veyl check
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Trip a service breaker after consecutive failures.
---

### Everyday Intuition

Like a home electrical breaker that opens automatically when current spikes.

### Walkthrough

Trip a service breaker after consecutive failures. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Failures(t) : Int = 0
state Open(t) : Bool = false
constraint TripLimit { forall t: Failures(t) < 3 || Open(t) }
branch record_fail() {
  trip ~> { Failures(t + 1) = Failures(t) + 1; Open(t + 1) = (Failures(t) + 1 >= 3) }
}
fn main() { record_fail() }
```
