---
title: Standing Constraint
group: Foundations
cmd: veyl check
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Add a Positive rule that holds across every tick.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

A `constraint` is a standing rule that applies across every tick of your program. Instead of scattering defensive `if` checks throughout your code, you declare the rule once and let `veyl-solver` enforce it everywhere.

Try changing `Coins(t) : Int = 50` to `-5` in the editor and pressing `Ctrl+Enter`. You will immediately see `veyl check` reject the origin state with a clear constraint violation.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Coins(t) : Int = 50
constraint Positive { forall t: Coins(t) >= 0 }
fn main() { }
```
