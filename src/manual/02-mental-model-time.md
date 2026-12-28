---
group: Foundations
title: Time as a Dimension
---

# Time as a Dimension

To understand Veyll quickly, compare how a conventional program and a Veyll program handle a simple bank withdrawal.

In a conventional language, you write `balance -= amount` and wrap it in an `if balance < 0` check. That works for one function, but as soon as you have ten functions, retries, and rollbacks, you are responsible for remembering every edge case in every code path. If you miss one, the bug ships to production.

In Veyll, you separate **what can happen** from **what is allowed to happen**.

## Thinking in Timelines

A Veyll program defines:

- **Origins (`state`)**: Starting values at tick `t = 0`.
- **Transitions (`branch`)**: Candidate steps that advance state from `t` to `t + 1`.
- **Standing Rules (`constraint`)**: Conditions that must hold across every tick `t`.

Instead of running one path blindly, `veyl check` explores all candidate futures side by side. Paths that stay inside your rules are kept (`● VERIFIED`). Paths that cross a rule boundary are removed before execution (`✕ PRUNED`). Paths that arrive at the same state merge cleanly (`▲ CONVERGED`).

## Side-by-Side Comparison

| Dimension | Conventional Imperative Code | Veyll Temporal Constraint Code |
|---|---|---|
| State updates | Overwrites memory in place | Appends frame `t + 1` from `t` |
| Safety checks | Scattered `if` guards at runtime | Single `constraint` checked across all ticks |
| Branching | Executes one path per run | Evaluates all candidate arms together |
| Rollbacks | Manual undo logic | Built-in `revert` arms and `~>` deltas |
| Debugging | Print logs and reproduction guesswork | Deterministic `.vyltrace` step-back |

## Why Reversibility Matters

Because every `~>` transition records the exact difference between frame `t` and frame `t + 1`, debugging is no longer a one-way street. When a branch is pruned at `t = 03`, you can rewind to `t = 02` and inspect the exact state that led to the violation—without adding a single log statement.

```vyl
state Fuel(t) : Int = 100

constraint NonNeg {
  forall t: Fuel(t) >= 0
}

branch burn(units: Int) {
  thrust ~> Fuel(t + 1) = Fuel(t) - units
  coast  ~> Fuel(t + 1) = Fuel(t)
}

fn main() {
  burn(60)
  burn(60)
}
```

In this snippet, firing `thrust` twice (`100 -> 40 -> -20`) is pruned automatically at `t = 02`, leaving only the safe trajectories (`100 -> 40 -> 40`, `100 -> 100 -> 40`, and `100 -> 100 -> 100`).
