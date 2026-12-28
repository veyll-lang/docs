---
group: Language Syntax
title: Pattern Matching & Control Flow
---

# Pattern Matching & Control Flow

Control flow in Veyll is designed for clarity and static termination. Inside `fn` helpers and `fn main()`, you have exhaustive `match` expressions, `if / else` statements, and bounded `for` loops.

## Exhaustive `match`

`match` inspects an `enum` (or scalar) and branches on its variants. Every possible variant must be covered; omitting a variant is a compile-time error.

```vyl
enum EscrowMode {
  Hold,
  Release(Int),
}

fn resolve_amount(mode: EscrowMode, base: Int) : Int {
  return match mode {
    EscrowMode::Hold => 0,
    EscrowMode::Release(bonus) => base + bonus,
  }
}

state Balance(t) : Int = 1000

branch release(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
}

fn main() {
  release(resolve_amount(EscrowMode::Release(100), 300))
}
```

## `if` and `else`

Conditions in `if` must evaluate strictly to `Bool`. Both branches of an `if / else` statement are enclosed in `{ ... }`.

```vyl
fn clamp_nonneg(x: Int) : Int {
  if x < 0 {
    return 0
  }
  return x
}

state Counter(t) : Int = 0
fn main() {
  let safe = clamp_nonneg(-25)
}
```

## Bounded `for` Loops

To guarantee that every timeline finishes in finite time, Veyll uses bounded range loops (`for i in start..end`), where `start..end` is half-open (`start <= i < end`). Unbounded `while` or `loop` constructs are intentionally omitted.

```vyl
state EscrowBalance(t) : Int = 1000

invariant NonNegativeEscrow {
  forall t in 0..10: EscrowBalance(t) >= 0
}

branch release(amount: Int) {
  commit ~> EscrowBalance(t + 1) = EscrowBalance(t) - amount
  revert ~> EscrowBalance(t + 1) = EscrowBalance(t)
}

fn main() {
  for i in 0..3 {
    release(400)
  }
}
```

## Edge Cases

- **Empty range (`for i in 3..3`)**: Executes zero iterations cleanly without error.
- **Branch fan-out inside loops**: Each `branch` call inside a `for` loop multiplies candidate timelines by the number of arms in that branch. Keep loop bounds tight and let `constraint` blocks prune invalid paths at each step.
