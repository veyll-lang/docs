---
title: Testing Pruned Paths
group: Testing & SMT
cmd: veyl test
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl test` to watch how the solver reacts.
summary: Assert that only valid outcomes survive an overdraw attempt.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

You can also write tests that deliberately attempt an invalid sequence—like releasing `600` twice from `1000`—and `assert` that the only surviving states at `t = 2` are `0`, `400`, or `1000` (proving `-200` was pruned).

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl test`, and inspect the diagnostic output and timeline hash.

```vyl
state Escrow(t) : Int = 1000
invariant NonNeg { forall t in 0..10: Escrow(t) >= 0 }
branch release(amt: Int) {
  commit ~> Escrow(t + 1) = Escrow(t) - amt
  revert ~> Escrow(t + 1) = Escrow(t)
}
test overdraw_pruned {
  release(600)
  release(600)
  assert Escrow(2) == 0 || Escrow(2) == 400 || Escrow(2) == 1000
}
```
