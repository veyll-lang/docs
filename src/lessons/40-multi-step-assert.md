---
title: Multi-Tick Assert
group: Testing & Verification
cmd: veyl test
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl test` to observe the updated solver trace.
summary: Assert relationships across t=0, t=1, and t=2.
---

### Everyday Intuition

Check not only where you land, but how each step moved from the last.

### Walkthrough

Assert relationships across t=0, t=1, and t=2. Run `veyl test` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl test`.

```vyl
state Level(t) : Int = 10
constraint Rising { forall t: Level(t) >= 10 }
branch climb() {
  up ~> Level(t + 1) = Level(t) + 5
}
test "two climbs" {
  climb()
  climb()
  assert Level(2) == 20
}
fn main() { climb() }
```
