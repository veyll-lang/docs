---
group: Temporal State
title: Reading t and t - 1
---

# Reading `t` and `t - 1`

Because every `state` in Veyll is a timeline of immutable frames, reading past values is both safe and zero-cost. You do not need extra "previousValue" variables—the language gives you direct access to `t` and `t - 1`.

## Reading `Name(t)` Inside Transitions

Inside a `branch` or `transition` arm, `Name(t)` refers to the value of `Name` at the *current* tick before the transition applies.

```vyl
state Counter(t) : Int = 10

branch advance(delta: Int) {
  step ~> Counter(t + 1) = Counter(t) + delta
  hold ~> Counter(t + 1) = Counter(t)
}

fn main() {
  advance(5)
  advance(10)
}
```

At `t = 0`, `Counter(t)` is `10`, so `step` produces `Counter(1) = 15`. At `t = 1`, `Counter(t)` is `15`, so `step` produces `Counter(2) = 25`.

## Reading `Name(t - 1)` for Deltas & Momentum

Constraints and transitions can also inspect `Name(t - 1)` to compare the current frame against the previous frame—for instance, to forbid sudden jumps in a ledger or sensor stream:

```vyl
state Reading(t) : Int = 50

constraint SmoothChange {
  forall t: Reading(t) - Reading(t - 1) <= 20
}

branch sample(next_val: Int) {
  record ~> Reading(t + 1) = next_val
}

fn main() {
  sample(65)
}
```

At `t = 0`, `t - 1` safely clamps to frame `0` so `Reading(0) - Reading(0) == 0 <= 20`, avoiding any out-of-bounds read at origin.

## Concrete Tick Indexing in `test` Blocks

Inside `test` blocks, you can assert against exact numbered ticks such as `Balance(0)`, `Balance(1)`, or `Balance(2)`:

```vyl
state Balance(t) : Int = 1000

constraint NonNeg { forall t: Balance(t) >= 0 }

branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

test verify_two_steps {
  settle(400)
  settle(400)
  assert Balance(2) >= 0
}
```

## Edge Cases

- **No future peeks**: Inside a `t -> t + 1` transition, you can read `t` and `t - 1`, never `t + 2`. Causality always flows forward during evaluation.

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
