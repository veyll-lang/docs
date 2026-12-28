---
group: Constraints & Proofs
title: Bounded Quantifiers
---

# Bounded Quantifiers (`forall t in a..b`)

By default, `forall t:` checks a rule across every tick of the execution. When a rule only applies during a specific phase—such as a warmup window, a 10-tick escrow hold, or a settlement period—you can scope it with a **bounded quantifier**: `forall t in start..end:`.

## Half-Open Range Semantics

Ranges in Veyll are half-open (`start <= t < end`), matching `for i in start..end` loops:

- `forall t in 0..10:` checks ticks `0, 1, 2, 3, 4, 5, 6, 7, 8, 9`.
- `forall t in 1..5:` skips `t = 0` (useful when a state is initialized to `0` at origin and must stay positive starting at `t = 1`).

```vyl
state QueueLen(t) : Int = 0

invariant BoundedQueue {
  forall t in 0..8: QueueLen(t) >= 0 && QueueLen(t) <= 32
}

branch enqueue(items: Int) {
  push ~> QueueLen(t + 1) = QueueLen(t) + items
  drop ~> QueueLen(t + 1) = QueueLen(t)
}

fn main() {
  enqueue(20)
  enqueue(20)
}
```

## Combining Bounded & Unbounded Rules

A module can mix unbounded safety rules (`forall t:`) with windowed phase rules (`forall t in 0..4:`). For example, you might require `Balance(t) >= 0` forever while also requiring a minimum reserve during the first three ticks:

```vyl
state Balance(t) : Int = 1000

constraint AlwaysNonNeg {
  forall t: Balance(t) >= 0
}

invariant WarmupFloor {
  forall t in 0..3: Balance(t) >= 500
}

branch spend(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  spend(600)
}
```

Here, committing `600` at `t = 1` satisfies `AlwaysNonNeg` (`400 >= 0`) but violates `WarmupFloor` (`400 < 500`), so the solver prunes it cleanly.

## Edge Cases

- **Bounds larger than the run**: If a run only reaches `t = 3` and your invariant says `forall t in 0..10`, the solver checks `0..=3` cleanly without padding extra empty ticks.
- **Empty range (`0..0`)**: Trivially satisfied; `veyl check` emits a warning if a range is empty.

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
