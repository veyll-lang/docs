---
group: Temporal State
title: Declaring state Name(t)
---

# Declaring `state Name(t)`

In Veyll, a `state` declaration defines a time-indexed sequence rather than a mutable variable. Every `state` has a name, a tick parameter `(t)`, an explicit type, and an initial value for tick `t = 0`.

```vyl
state Balance(t) : Int = 1000
state Retries(t) : Int = 0
state Active(t)  : Bool = true
```

## What Happens at `t = 0`

Before `fn main()` or any `test` block runs, the runtime initializes frame `t = 0` using the right-hand expression of each `state` declaration. Once initialized:

1. Frame `0` is **permanently immutable**.
2. All `constraint` and `invariant` rules are checked immediately at `t = 0`. If your initial state already violates a rule (for example, `Balance(t) = -10` with `NonNeg`), verification fails at `t = 00` before any branch runs.

## Multiple Independent States

A module can declare as many `state` variables as needed. Each one evolves in lockstep on the same global tick clock `t`:

```vyl
state Balance(t) : Int = 1000
state TxCount(t) : Int = 0

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> {
    Balance(t + 1) = Balance(t) - amount
    TxCount(t + 1) = TxCount(t) + 1
  }
  revert ~> {
    Balance(t + 1) = Balance(t)
    TxCount(t + 1) = TxCount(t)
  }
}

fn main() {
  settle(250)
}
```

## Unchanged States Carry Forward

If a `branch` arm updates `Balance(t + 1)` and does not mention `TxCount(t + 1)`, `TxCount` automatically preserves its value from tick `t` into `t + 1`. You only need to write assignments for the states that actually change in that arm.

## Edge Cases

- **Missing `(t)`**: Writing `state Balance : Int = 1000` is a syntax error; the `(t)` index is mandatory.
- **No implicit `null` / uninitialized state**: Every `state` must provide an `=` initializer expression.
- **Top-level scope only**: `state` declarations belong at module level, never nested inside `fn` or `branch` blocks.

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
