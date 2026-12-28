---
group: Branching & Replay
title: Built-In test & assert
---

# Built-In `test` & `assert` Blocks

Veyll treats testing as a first-class language feature. You can place `test` blocks directly inside any `.vyl` file or in dedicated `.vyltest` files and run them with `veyl test`.

## Writing a `test` Block

Inside a `test` block, you call `branch` or `transition` steps just like in `main()`, then use `assert` to verify exact state values at specific ticks:

```vyl
state EscrowBalance(t) : Int = 1000

invariant NonNegativeEscrow {
  forall t in 0..10: EscrowBalance(t) >= 0
}

branch release(amount: Int) {
  commit ~> EscrowBalance(t + 1) = EscrowBalance(t) - amount
  revert ~> EscrowBalance(t + 1) = EscrowBalance(t)
}

test escrow_safe_release {
  release(400)
  release(400)
  assert EscrowBalance(2) >= 0
}

test escrow_overdraw_pruned {
  release(600)
  release(600)
  assert EscrowBalance(2) == 0 || EscrowBalance(2) == 400 || EscrowBalance(2) == 1000
}
```

## How `assert` Evaluates Across Branches

When a `test` block calls `release(600)` twice, `NonNegativeEscrow` prunes the double-commit path (`-200`). The `assert` statement then checks **every surviving verified timeline** at tick `2`:
- `commit(600) → revert(600)` has `EscrowBalance(2) == 400` (passes)
- `revert(600) → commit(600)` has `EscrowBalance(2) == 400` (passes)
- `revert(600) → revert(600)` has `EscrowBalance(2) == 1000` (passes)

If *any* surviving timeline fails the `assert`, the test fails and prints the exact counterexample timeline.

## Running Tests

```bash
veyl test src/main.vyl
veyl test tests/
```
