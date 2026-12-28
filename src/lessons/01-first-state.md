---
title: First State
group: Foundations
cmd: veyl check
level: Beginner
duration: 3 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Initialize a time-indexed state variable and verify it.
---

### Everyday Intuition

Think of a ledger where every entry keeps its full receipt instead of erasing yesterday’s total.

### Walkthrough

In conventional languages, a variable holds a single mutable value: once you overwrite it, the past is gone. In Veyll, every tracked quantity is declared as a **temporal state** indexed by a logical tick `t`, starting at origin `t = 0`.

Here `Balance(t) : Int = 1000` anchors the initial frame at `1000`. The `NonNeg` constraint then checks that `Balance(t) >= 0` holds at `t = 0`.

Run `veyl check` in `veyl-sh` to verify the origin state and see the solver confirm `● VERIFIED`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
fn main() { }
```
