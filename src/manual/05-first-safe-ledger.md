---
group: Foundations
title: Your First Safe Ledger
---

# Your First Safe Ledger

The quickest way to feel how Veyll works is to write a small ledger that prevents overdraws. We will start with a balance of `1000`, add a rule that forbids negative balances, and test two withdrawals.

## Step 1: Write `src/main.vyl`

Open `src/main.vyl` and enter the following program:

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
  settle(900)
}
```

Here is what each block does:
- `state Balance(t) : Int = 1000` sets the starting balance at `t = 0`.
- `constraint NonNeg` states that `Balance(t)` can never drop below `0` at any tick.
- `branch settle(amount)` offers two reversible paths: `commit` subtracts `amount`, while `revert` leaves `Balance` unchanged.
- `fn main()` calls `settle(400)` at `t = 1` and `settle(900)` at `t = 2`.

## Step 2: Check All Timelines

Run `veyl check src/main.vyl`:

```bash
veyl check src/main.vyl
```

Because `settle` has 2 arms and is called twice, there are `2 × 2 = 4` candidate paths:
1. `commit(400) → commit(900)` reaches `-300` at `t = 2`. It violates `NonNeg` and is stamped `✕ PRUNED`.
2. `commit(400) → revert(900)` ends at `600` (`● VERIFIED`).
3. `revert(400) → commit(900)` ends at `100` (`● VERIFIED`).
4. `revert(400) → revert(900)` ends at `1000` (`● VERIFIED`).

## Step 3: Inspect the Trace Graph

Run `veyl trace src/main.vyl` to print the step-by-step ASCII timeline graph and see the `NonNeg` constraint plane directly in your terminal:

```bash
veyl trace src/main.vyl
veyl run src/main.vyl
```

You now have a working, verified temporal program—with zero manual `if` guards.
