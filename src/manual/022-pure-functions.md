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

## Quick Summary

- State advances strictly at explicit `~>` boundaries from `t` to `t + 1`.
- Standing `constraint` and `invariant` rules slice across every reachable tick before commit.
- Every surviving trajectory carries a deterministic BLAKE3 fingerprint ready for replay.

## Practical Guidelines & Takeaways

Start with the smallest possible state surface and add constraints incrementally. Running `veyl check --timeline=all` after each rule shows you immediately which branches remain viable and which invalid transitions get pruned, keeping both your mental model and your test suite sharp.
