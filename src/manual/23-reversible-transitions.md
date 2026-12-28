---
group: Branching & Replay
title: Reversible ~> Steps
---

# Reversible `~>` Steps

In most languages, an assignment like `balance -= 400` destroys the previous value. Once it executes, the only way to see the earlier state is to restart the program or read through manual log lines.

Veyll's `~>` operator is designed for **reversible execution**. Each `~>` arm computes frame `t + 1` from frame `t` and records the exact state delta in the execution lattice.

## Forward and Backward Stepping

Because every transition delta is preserved:
1. **`veyl trace`** prints the exact before-and-after values at every tick (`Balance: 1000 → 600`, or `no state change (reversible)`).
2. **`veyl debug`** and the **VS Code extension (`veyll-lang.veyll`)** implement DAP `stepBack` and `reverseContinue`, letting you step backward from tick `t + 1` to tick `t` and inspect variables as they existed before a branch forked.

```vyl
state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
  settle(200)
}
```

## Why `revert` Arms Stay Cheap

When a `revert` arm sets `Balance(t + 1) = Balance(t)`, `veyl-runtime` recognizes a zero-delta frame and records a lightweight reversible marker rather than duplicating state memory.

## Edge Cases

- **Reversibility vs. I/O**: Pure temporal state inside `.vyl` is 100% reversible; external side effects do not exist inside `branch` blocks.
