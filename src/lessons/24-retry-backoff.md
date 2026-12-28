---
title: Retry Counter
group: Branching & Replay
cmd: veyl check
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Track bounded retry attempts across a workflow.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Network calls fail and retry. By modeling `Attempts(t)` with a `MaxRetries` constraint (`Attempts(t) <= 3`), you can prove that a retry state machine never spins infinitely—even across arbitrary combinations of `fail` and `succeed` outcomes.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Attempts(t) : Int = 0
constraint MaxRetries { forall t: Attempts(t) <= 3 }
branch try_rpc {
  fail    ~> Attempts(t + 1) = Attempts(t) + 1
  succeed ~> Attempts(t + 1) = Attempts(t)
}
fn main() {
  try_rpc()
  try_rpc()
}
```
