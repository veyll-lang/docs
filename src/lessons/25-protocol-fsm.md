---
title: Protocol State Machine
group: Branching & Replay
cmd: veyl trace
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Model a 3-step handshake state counter.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Finite state machines are natural in Veyll. Here `Phase(t)` models a 3-step handshake (`0 → 1 → 2`). `ValidPhase` bounds `Phase(t)` to `[0, 2]`, so calling `handshake()` three times automatically prunes any trajectory that tries to `advance` past phase `2`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
state Phase(t) : Int = 0
constraint ValidPhase { forall t: Phase(t) >= 0 && Phase(t) <= 2 }
branch handshake {
  advance ~> Phase(t + 1) = Phase(t) + 1
  stay    ~> Phase(t + 1) = Phase(t)
}
fn main() {
  handshake()
  handshake()
  handshake()
}
```
