---
title: First Unit Test
group: Testing & SMT
cmd: veyl test
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl test` to watch how the solver reacts.
summary: Write a test block with assert and run it via veyl test.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Testing is built directly into the language. A `test` block runs transitions just like `main()`, then uses `assert` to check concrete tick values across **all surviving timelines**.

If any valid timeline violates `Balance(1) >= 0`, `veyl test` fails and prints the exact failing timeline.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl test`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}
test safe_settle {
  settle(400)
  assert Balance(1) >= 0
}
```
