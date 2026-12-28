---
title: Auction Clearing
group: Real-World Models
cmd: veyl check
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Ensure the winning bid clears above the reserve price.
---

### Everyday Intuition

Like a sealed-bid auction where the gavel only falls if the reserve is met.

### Walkthrough

Ensure the winning bid clears above the reserve price. Run `veyl check` in `veyl-sh` to inspect how the solver evaluates each candidate trajectory.

### Predict Before You Run

Trace the values at `t = 0` and `t = 1`. Which transitions satisfy the constraint and which get pruned?

### Try Breaking It

Modify a literal in the editor below so one branch crosses the constraint boundary, then re-run `veyl check`.

```vyl
state Bid(t) : Int = 0
state Cleared(t) : Bool = false
constraint Reserve { forall t: !Cleared(t) || Bid(t) >= 500 }
branch clear(offer: Int) {
  accept ~> { Bid(t + 1) = offer; Cleared(t + 1) = true }
  pass ~> { Bid(t + 1) = Bid(t); Cleared(t + 1) = false }
}
fn main() { clear(650) }
```
