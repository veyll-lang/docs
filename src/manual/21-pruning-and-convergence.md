---
group: Constraints & Solver
title: Pruning & Convergence
---

# Pruning & Convergence

When you run `veyl check` or `veyl trace`, you will see three crisp visual markers in the output: `● VERIFIED`, `✕ PRUNED`, and `▲ CONVERGED`. Understanding how the solver produces these three states is the key to reading any Veyll trace at a glance.

## The Three Timeline Outcomes

| Marker | Meaning | Included in `veyl run`? |
|---|---|---|
| `● VERIFIED` | Satisfied every `constraint` and `invariant` across all ticks | Yes |
| `✕ PRUNED` | Violated a rule at a specific tick `t`; halted immediately | No |
| `▲ CONVERGED` | Reached the exact same state hash as an earlier verified timeline | Deduplicated |

## Tracing Pruning & Convergence Live

Consider the classic ledger with `settle`, `deposit`, and a second `settle`:

```vyl
state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

branch deposit(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) + amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
  deposit(400)
  settle(1200)
}
```

When `veyl check` evaluates the `2 × 2 × 2 = 8` paths:
1. Three paths drop below `0` at `t = 03` (`-200`, `-600`, `-200`) and are stamped `✕ PRUNED`.
2. Five paths stay non-negative (`● VERIFIED`).
3. Notice two of those valid paths:
   - `settle::commit (600) → deposit::commit (1000) → settle::revert (1000)`
   - `settle::revert (1000) → deposit::revert (1000) → settle::revert (1000)`
   Both arrive at `Balance = 1000` with the exact same state hash (`0xedc5..27e0`), so the solver marks the merge with **`▲ CONVERGED`**.

## Why Convergence Matters

Convergence is what keeps temporal verification fast. Even when a workflow has dozens of branching steps, paths that cancel out or settle to identical states merge on their BLAKE3 state hash—collapsing a huge tree into a compact, auditable DAG.
