---
title: Inventory Lock
group: Real-World Models
cmd: veyl check
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Reserve warehouse stock without overselling.
---

### Everyday Intuition

Think of concert seats held in a cart—stock can never drop below zero.

### Walkthrough

Reserve warehouse stock without overselling. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Stock(t) : Int = 12
state Reserved(t) : Int = 0
constraint NonNegStock { forall t: Stock(t) >= 0 }
invariant TotalUnits { forall t: Stock(t) + Reserved(t) == 12 }
branch hold(qty: Int) {
  reserve ~> { Stock(t + 1) = Stock(t) - qty; Reserved(t + 1) = Reserved(t) + qty }
  decline ~> { Stock(t + 1) = Stock(t); Reserved(t + 1) = Reserved(t) }
}
fn main() { hold(4) }
```
