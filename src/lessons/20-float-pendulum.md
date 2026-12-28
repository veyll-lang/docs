---
title: Float State
group: Types & Logic
cmd: veyl check
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Model continuous quantities with deterministic Float.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

`Float` uses 64-bit IEEE-754 arithmetic with one strict rule: `NaN` and `±Infinity` are disallowed so floating-point traces remain bit-identical across CPUs.

Here `SafeAngle` constrains `Angle(t)` to `[-1.57, 1.57]` radians, verifying a `0.5` radian step cleanly.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Angle(t) : Float = 0.25
constraint SafeAngle { forall t: Angle(t) >= -1.57 && Angle(t) <= 1.57 }
branch swing(d: Float) {
  step ~> Angle(t + 1) = Angle(t) + d
}
fn main() {
  swing(0.5)
}
```
