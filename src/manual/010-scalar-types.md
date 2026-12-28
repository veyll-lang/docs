---
group: Language Syntax & Types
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

## Cross-Platform & Determinism Notes

Because `veyl-hir`, `veyl-solver`, and `veyl-runtime` forbid randomized hash seeds and unordered iteration, every diagnostic span, branch ID (`#01`, `#02`), and BLAKE3 state hash is bit-for-bit identical across Linux, macOS, and Windows.

## Related Reference Chapters

- **Foundations**: Review *Time as a Dimension* and *Your First Safe Ledger* for the core tick model.
- **Constraints & Proofs**: See *Standing Rules (constraint)* and *Reading Counterexamples* for pruning diagnostics.
- **CLI & Tooling**: Run `veyl check --timeline=all` or open the timeline in `veyl-trace` to inspect every branch visually.
