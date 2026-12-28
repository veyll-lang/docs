---
title: Toolchain Doctor
group: Testing & SMT
cmd: veyl doctor
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl doctor` to watch how the solver reacts.
summary: Verify your installed veyl, veylc, and veyl-trace binaries.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Whenever you install or update Veyll on a new machine, `veyl doctor` checks that `veyl`, `veylc`, `veyl-trace`, and the `std/` library are properly configured and prints a clean diagnostic summary.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl doctor`, and inspect the diagnostic output and timeline hash.

```vyl
state Ready(t) : Bool = true
fn main() { }
```
