---
group: Temporal State
title: Pure Functions (fn)
---

# Pure Functions (`fn`)

Pure functions let you organize business logic—fees, clamps, interest formulas, or enum dispatch—without tangling them into state transitions.

## Syntax & Purity Guarantees

A function declares typed parameters and an explicit return type after `:`:

```vyl
fn fee(amount: Int) : Int {
  return amount / 50
}
```

Every `fn` in Veyll is **pure**:
1. It reads only its explicit parameters.
2. It cannot mutate global `state` or call `branch` arms directly (except `fn main()`, which orchestrates the top-level timeline).
3. Given the same inputs, it always returns the exact same output on every machine.

## Using Pure Functions in Branches

You can call pure functions on the right-hand side of any `~>` assignment or inside `fn main()` to compute arguments before calling a `branch`:

```vyl
fn calc_fee(amount: Int) : Int {
  return amount / 20
}

fn clamp_nonneg(x: Int) : Int {
  if x < 0 { return 0 }
  return x
}

state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch withdraw(raw_amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - clamp_nonneg(raw_amt) - calc_fee(raw_amt)
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  withdraw(200)
}
```

## Early Returns & Recursion

Functions support early `return` inside `if` blocks. Keep recursion bounded or prefer bounded `for` loops so every function call terminates cleanly within the solver's step budget.

## Edge Cases

- **Missing return type**: Functions that compute a value must declare `: ReturnType` (for example, `fn fee(x: Int) : Int`). Only `fn main()` omits the return type.
- **No implicit return**: Always write `return ...` when returning a value from a function body.
