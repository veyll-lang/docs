---
title: Conditional Logic
group: Types & Logic
cmd: veyl check
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Use if/else inside pure functions.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Inside `fn` helpers and `main()`, `if` conditions must evaluate strictly to `Bool`—there is no implicit integer truthiness—and bodies always use explicit `{ ... }` braces.

Here `clamp(x)` guards against negative inputs before passing the sanitized value into `debit`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 500
constraint NonNeg { forall t: Balance(t) >= 0 }
branch debit(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
}
fn clamp(x: Int) : Int {
  if x < 0 { return 0 }
  return x
}
fn main() {
  debit(clamp(200))
}
```
