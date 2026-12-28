---
title: Conservation Law
group: Constraints
cmd: veyl trace
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Keep total value conserved across two accounts.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

If you debited `AccountA` in one tick and credited `AccountB` in the next, total funds would be temporarily wrong in between. Braced `{ ... }` transitions solve this by updating both states atomically in the same tick.

Every expression on the right-hand side reads from frame `t` and commits together into frame `t + 1`, so `A(t) + B(t) == 1200` holds at every single step.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state A(t) : Int = 1000
state B(t) : Int = 200
constraint Total { forall t: A(t) + B(t) == 1200 }
branch move(amt: Int) {
  send ~> {
    A(t + 1) = A(t) - amt
    B(t + 1) = B(t) + amt
  }
}
fn main() {
  move(250)
}
```
