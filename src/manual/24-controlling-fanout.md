---
group: Branching & Replay
title: Controlling Branch Fan-Out
---

# Controlling Branch Fan-Out

Each `branch` call multiplies the number of candidate trajectories by the number of arms in that branch. Two 2-arm branches create `4` timelines; ten 2-arm branches create `1,024`; twenty create over a million. Keeping your temporal model crisp and bounded ensures `veyl check` finishes in milliseconds.

## Three Practical Techniques

1. **Prune early with tight `constraint` blocks**: The solver drops an invalid trajectory at the *first* tick that violates a rule, never expanding its children.
2. **Rely on state convergence (`▲ CONVERGED`)**: Commutative operations (such as `+100` followed by `-100`, or `revert` followed by `revert`) land on the same state hash and merge automatically.
3. **Separate deterministic steps into `transition`**: If a step only has one valid outcome, use `transition` (1 arm) instead of adding an unused `revert` arm.

```vyl
state Attempts(t) : Int = 0
state Step(t)     : Int = 0

constraint MaxRetries {
  forall t: Attempts(t) <= 3
}

transition advance_clock {
  tick ~> Step(t + 1) = Step(t) + 1
}

branch try_rpc {
  fail    ~> Attempts(t + 1) = Attempts(t) + 1
  succeed ~> Attempts(t + 1) = Attempts(t)
}

fn main() {
  advance_clock()
  try_rpc()
  try_rpc()
}
```

## Edge Cases

- **Deep loops with wide branches**: A `for i in 0..10` loop calling a 3-arm branch generates `3^10 = 59,049` candidates unless constrained early. Split long workflows into smaller verified phases or test concrete scenarios with `test` blocks.
