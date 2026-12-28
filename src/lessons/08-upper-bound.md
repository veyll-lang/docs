---
title: Upper Bound Rule
group: Constraints
cmd: veyl check
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Combine lower and upper bounds using &&.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

Constraints can combine multiple boolean conditions with `&&` and `||`. Here `SafeRange` keeps `Temp(t)` strictly between `0` and `100` inclusive.

Starting at `22`, warming by `50` (`72`) and then warming by `40` (`112`) exceeds `100`, so the double-warm path is pruned at `t = 02`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Temp(t) : Int = 22
constraint SafeRange { forall t: Temp(t) >= 0 && Temp(t) <= 100 }
branch heat(d: Int) {
  warm ~> Temp(t + 1) = Temp(t) + d
  cool ~> Temp(t + 1) = Temp(t) - d
}
fn main() {
  heat(50)
  heat(40)
}
```
