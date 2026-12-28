---
group: Temporal State
title: Declaring state Name(t)
---

# Declaring `state Name(t)`

In Veyll, a `state` declaration defines a time-indexed sequence rather than a mutable variable. Every `state` has a name, a tick parameter `(t)`, an explicit type, and an initial value for tick `t = 0`.

```vyl
state Balance(t) : Int = 1000
state Retries(t) : Int = 0
state Active(t)  : Bool = true
```

## What Happens at `t = 0`

Before `fn main()` or any `test` block runs, the runtime initializes frame `t = 0` using the right-hand expression of each `state` declaration. Once initialized:

1. Frame `0` is **permanently immutable**.
2. All `constraint` and `invariant` rules are checked immediately at `t = 0`. If your initial state already violates a rule (for example, `Balance(t) = -10` with `NonNeg`), verification fails at `t = 00` before any branch runs.

## Multiple Independent States

A module can declare as many `state` variables as needed. Each one evolves in lockstep on the same global tick clock `t`:

```vyl
state Balance(t) : Int = 1000
state TxCount(t) : Int = 0

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> {
    Balance(t + 1) = Balance(t) - amount
    TxCount(t + 1) = TxCount(t) + 1
  }
  revert ~> {
    Balance(t + 1) = Balance(t)
    TxCount(t + 1) = TxCount(t)
  }
}

fn main() {
  settle(250)
}
```

## Unchanged States Carry Forward

If a `branch` arm updates `Balance(t + 1)` and does not mention `TxCount(t + 1)`, `TxCount` automatically preserves its value from tick `t` into `t + 1`. You only need to write assignments for the states that actually change in that arm.

## Edge Cases

- **Missing `(t)`**: Writing `state Balance : Int = 1000` is a syntax error; the `(t)` index is mandatory.
- **No implicit `null` / uninitialized state**: Every `state` must provide an `=` initializer expression.
- **Top-level scope only**: `state` declarations belong at module level, never nested inside `fn` or `branch` blocks.
