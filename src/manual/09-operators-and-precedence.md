---
group: Language Syntax
title: Operators & Precedence
---

# Operators & Precedence

Veyll expressions use familiar C/Rust-style operators with predictable mathematical precedence and left-to-right associativity for binary operations.

## Complete Precedence Table

| Level | Operators | Associativity | Description |
|---|---|---|---|
| 1 (Highest) | `(...)`, `f(args)`, `State(t)`, `obj.field` | Left | Grouping, function calls, tick lookup, field access |
| 2 | `-` (unary), `!` | Right | Arithmetic negation, logical NOT |
| 3 | `*`, `/`, `%` | Left | Multiplication, division, remainder |
| 4 | `+`, `-` | Left | Addition, subtraction |
| 5 | `<`, `<=`, `>`, `>=` | Left | Relational ordering |
| 6 | `==`, `!=` | Left | Equality and inequality |
| 7 | `&&` | Left | Short-circuit logical AND |
| 8 | `\|\|` | Left | Short-circuit logical OR |
| 9 (Lowest) | `~>`, `=` | Right | Reversible transition and state assignment |

## Arithmetic & Logical Rules

- **Unary `-`** applies only to `Int` and `Float`.
- **Unary `!`** applies only to `Bool`.
- **`&&` and `||`** require both operands to be `Bool` and evaluate left-to-right with short-circuiting.
- **Comparison operators** (`<`, `<=`, `>`, `>=`) require matching numeric types (`Int` with `Int`, or `Float` with `Float`) and yield `Bool`.
- **Equality (`==`, `!=`)** works on `Int`, `Float`, `Bool`, `String`, and structural values of the same type.

```vyl
state Temp(t) : Int = 22
state Alarm(t) : Bool = false

constraint SafeRange {
  forall t: Temp(t) >= 0 && Temp(t) <= 100
}

branch adjust(delta: Int) {
  warm ~> {
    Temp(t + 1) = Temp(t) + delta
    Alarm(t + 1) = (Temp(t) + delta) > 85
  }
  cool ~> {
    Temp(t + 1) = Temp(t) - delta
    Alarm(t + 1) = false
  }
}

fn main() {
  adjust(40)
}
```

## The Reversible Arrow (`~>`)

Unlike `=`, which binds a local value or assigns a `t + 1` frame inside a transition, `~>` introduces a **named, reversible branch arm**. Each `~>` arm records the exact delta from frame `t` to `t + 1`, allowing `veyl trace` and VS Code to step both forward and backward cleanly.

## Edge Cases

- **Modulo `%` on negative integers**: Matches Rust/C truncated-division semantics (`(-7) % 3 == -1`).
- **Parenthesizing mixed boolean clauses**: When combining `&&` and `||` in `assert` or `constraint` expressions, `&&` binds tighter than `||`. Adding parentheses around grouped clauses makes intent unmistakable.

```vyl
state Escrow(t) : Int = 1000

constraint NonNeg { forall t: Escrow(t) >= 0 }

branch release(amt: Int) {
  commit ~> Escrow(t + 1) = Escrow(t) - amt
  revert ~> Escrow(t + 1) = Escrow(t)
}

test valid_outcomes {
  release(600)
  release(600)
  assert (Escrow(2) == 0 || Escrow(2) == 400) || Escrow(2) == 1000
}
```
