---
group: Language Syntax
title: Scalar Types
---

# Scalar Types

Veyll keeps its core type system small so the compiler and SMT solver can reason about every value without ambiguity. Every `state`, function parameter, struct field, and return type must be explicitly annotated—there is no hidden implicit coercion between numbers, booleans, or strings.

## The Four Scalar Types

| Type | Bit Width / Layout | Overflow / Special Values | Typical Use |
|---|---|---|---|
| `Int` | Signed 64-bit (`i64`) | Checked; overflow is an error | Balances, counters, tick offsets, votes |
| `Float` | IEEE-754 64-bit (`f64`) | Finite only (`NaN` / `Inf` rejected) | Physics simulations, ratios, angles |
| `Bool` | 1-bit logical (`true`/`false`) | Strict boolean (no `0`/`1` truthiness) | Locks, flags, constraint predicates |
| `String` | Immutable UTF-8 | Content-hashed in `.vyltrace` | Account labels, actor IDs, trace tags |

## Integer Arithmetic (`Int`)

`Int` supports `+`, `-`, `*`, `/`, and `%`. Integer division truncates toward zero. Unlike C or unchecked systems languages, `Int` arithmetic in Veyll never wraps silently on overflow; if a calculation exceeds `i64` bounds, the solver marks the branch as invalid.

```vyl
fn net_after_fee(gross: Int) : Int {
  let fee = gross / 20
  return gross - fee
}

state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch payout(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - net_after_fee(amount)
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  payout(200)
}
```

## Deterministic Floats (`Float`)

`Float` follows IEEE-754 double precision with one strict guardrail: `NaN` and `±Infinity` are forbidden. Division by `0.0` or operations that produce non-finite values immediately fail verification, ensuring every floating-point trace hashes identically across hardware.

```vyl
state Angle(t) : Float = 0.25

constraint SafeArc {
  forall t: Angle(t) >= -1.57 && Angle(t) <= 1.57
}

branch swing(delta: Float) {
  step ~> Angle(t + 1) = Angle(t) + delta
}

fn main() {
  swing(0.5)
}
```

## Booleans & Strings (`Bool`, `String`)

Veyll does not allow implicit integer-to-boolean conversion: `if count` is a type error; write `if count > 0`. Strings are immutable and primarily used in `struct` metadata and trace annotations.

## No Implicit Coercions

You cannot add an `Int` and a `Float` directly (`10 + 0.5` is a compile-time type mismatch). Keeping conversions explicit avoids subtle rounding bugs in financial and control-loop code.
