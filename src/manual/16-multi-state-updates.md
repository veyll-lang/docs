---
group: Temporal State
title: Multi-State Atomic Updates
---

# Multi-State Atomic Updates

In real systems, a single logical step often touches more than one piece of state at the same time—for example, moving funds from `AccountA` to `AccountB`, or incrementing a `Term` while resetting `Votes`.

If those updates happened in separate ticks, there would be an intermediate frame where total funds were temporarily wrong, causing a conservation constraint to fail. Veyll solves this cleanly with **braced multi-state transitions**.

## Atomic `{ ... }` Transition Blocks

Wrap multiple `State(t + 1) = ...` assignments in braces after `~>`. Every assignment in the block reads from the *same* frame `t` and commits together into frame `t + 1`.

```vyl
state AccountA(t) : Int = 1000
state AccountB(t) : Int = 200

constraint Conserved {
  forall t: AccountA(t) + AccountB(t) == 1200
}

constraint BothNonNeg {
  forall t: AccountA(t) >= 0 && AccountB(t) >= 0
}

branch transfer(amount: Int) {
  commit ~> {
    AccountA(t + 1) = AccountA(t) - amount
    AccountB(t + 1) = AccountB(t) + amount
  }
  revert ~> {
    AccountA(t + 1) = AccountA(t)
    AccountB(t + 1) = AccountB(t)
  }
}

fn main() {
  transfer(400)
  transfer(700)
}
```

## Why Order Inside `{ ... }` Does Not Leak

Suppose you wrote:
```vyl
AccountA(t + 1) = AccountA(t) - amount
AccountB(t + 1) = AccountB(t) + amount
```
Even if a third line read `AccountA(t)`, it would still see `AccountA` at tick `t`, **not** the newly written `AccountA(t + 1)`. Because all right-hand expressions evaluate against frame `t`, the order of assignments inside `{ ... }` never introduces subtle ordering bugs.

## Edge Cases

- **Duplicate target in one arm**: Assigning to the same `State(t + 1)` twice inside one `{ ... }` block is rejected to prevent ambiguity.
- **Partial updates**: Any `state` not listed in the `{ ... }` block automatically carries its `t` value forward to `t + 1`.
