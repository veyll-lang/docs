---
group: Temporal State
title: Writing t + 1 Transitions
---

# Writing `t + 1` Transitions

Time advances in Veyll exclusively through `~>` transitions inside `branch` and `transition` blocks. Each assignment writes to `State(t + 1)` using expressions computed from frame `t` and the arm's arguments.

## Anatomy of a Transition Assignment

```vyl
state Fuel(t) : Int = 100

constraint HasFuel {
  forall t: Fuel(t) >= 0
}

branch burn(units: Int) {
  thrust ~> Fuel(t + 1) = Fuel(t) - units
  coast  ~> Fuel(t + 1) = Fuel(t)
}

fn main() {
  burn(35)
  burn(40)
}
```

Every time `burn` is called in `main()`, the global tick counter advances by `1`:
- Before `main()`: `t = 0`, `Fuel(0) = 100`.
- First `burn(35)`: creates frame `t = 1` (`65` on `thrust`, `100` on `coast`).
- Second `burn(40)`: creates frame `t = 2` (`25`, `65`, `60`, or `100`).

## Single-Arm `transition` vs Multi-Arm `branch`

When a step has only one deterministic outcome (no fork), you can still express it cleanly as a single-arm `branch` or `transition`:

```vyl
state TickCount(t) : Int = 0

transition tick_once {
  advance ~> TickCount(t + 1) = TickCount(t) + 1
}

fn main() {
  tick_once()
  tick_once()
}
```

## Reading Updated Values Across Calls

Because `main()` sequences transitions in order, the second call sees the `t + 1` frame produced by the first call. Each active timeline maintains its own isolated history array, so two parallel branches never overwrite each other's state.

## Edge Cases

- **Cannot assign to `State(t)`**: Writing `Balance(t) = 0` inside a branch is rejected; transitions must target `State(t + 1)`.
- **Cannot mutate state inside `fn`**: Helper functions declared with `fn` are pure and cannot contain `~>` transitions. Only `branch` and `transition` blocks advance `t`.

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
