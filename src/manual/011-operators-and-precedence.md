---
group: Language Syntax & Types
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

## Mental Model & Design Rationale

This chapter builds on Veyll's central rule: *make time and rules explicit so illegal states become unrepresentable before execution*. Rather than hiding mutations behind implicit callbacks or ambient global state, every declaration makes its inputs, its tick boundary (`t` versus `t + 1`), and its failure condition visible to both the reader and the compiler.

## Annotated Code Walkthrough

Consider how these rules behave inside a self-contained module with explicit state, a standing constraint, and a reversible branch:

```vyl
state Balance(t) : Int = 1000
state Retries(t) : Int = 0

constraint SafeLedger {
  forall t: Balance(t) >= 0 && Retries(t) <= 3
}

branch apply_step(delta: Int) {
  commit ~> {
    Balance(t + 1) = Balance(t) + delta
    Retries(t + 1) = Retries(t)
  }
  retry ~> {
    Balance(t + 1) = Balance(t)
    Retries(t + 1) = Retries(t) + 1
  }
}

test "preserves safety across commit and retry" {
  apply_step(-250)
  assert Balance(t) >= 0
}
```

1. **Origin frame (`t = 0`)**: `Balance(0)` starts at `1000` and `Retries(0)` starts at `0`.
2. **Atomic transition (`t -> t + 1`)**: Every right-hand expression inside `commit ~>` or `retry ~>` reads from frame `t`, so updates never observe half-written state.
3. **Solver check**: Both candidate timelines are checked against `SafeLedger`; any step pushing `Balance` below `0` or `Retries` above `3` is pruned immediately with an exact counterexample.

## Edge Cases & Common Pitfalls

- **Reading `t + 1` on the right-hand side**: Expressions on the right of `=` inside a transition arm can only read `t` or `t - 1`. Attempting to read `t + 1` triggers a compile-time causality error.
- **Shadowing across ticks**: Treat `Name(t)` as an immutable snapshot at tick `t`. When you need an intermediate calculation inside a transition, bind it cleanly with a pure `fn` helper or a local `let`.
- **Unbounded fan-out**: When chaining several multi-arm `branch` calls in sequence, keep your branching factor intentional or cap exploration bounds in `veyl.toml` so solver checks remain sub-second.
- **Implicit conversions**: Veyll never silently widens `Int` to `Float` or coerces `Bool` to `Int`. Annotate types explicitly to keep solver constraints exact.
