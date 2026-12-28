---
group: Branching & Replay
title: Forking with branch
---

# Forking with `branch`

A `branch` block declares two or more candidate transitions that fork execution at tick `t`. Instead of guessing which path a concurrent or distributed system might take, you list the possible outcomes explicitly—for example, `commit` vs `revert`, `accept` vs `reject`, or `buy` vs `restock`.

## Multi-Arm Branching

A `branch` is not limited to two arms. You can declare as many arms as the domain requires:

```vyl
state Stock(t) : Int = 10

constraint InStock {
  forall t: Stock(t) >= 0
}

branch order {
  buy_one ~> Stock(t + 1) = Stock(t) - 1
  buy_six ~> Stock(t + 1) = Stock(t) - 6
  restock ~> Stock(t + 1) = Stock(t) + 5
}

fn main() {
  order()
  order()
}
```

With 3 arms called twice, the solver explores `3 × 3 = 9` trajectories. When `buy_six` runs twice (`10 → 4 → -2`), `InStock` catches the negative inventory at `t = 02` and prunes that single branch while keeping all 8 valid paths.

## Parameterized Branches

Branches accept typed parameters just like `fn`, allowing you to reuse the same `commit / revert` pattern with different amounts across `main()`:

```vyl
state Votes(t) : Int = 0

constraint QuorumCap {
  forall t: Votes(t) <= 5
}

branch cast(n: Int) {
  accept ~> Votes(t + 1) = Votes(t) + n
  reject ~> Votes(t + 1) = Votes(t)
}

fn main() {
  cast(3)
  cast(3)
}
```

## Edge Cases

- **Single-arm `branch`**: Legal, though `transition` communicates intent more clearly when there is no fork.
- **Empty `branch`**: A `branch` block with zero arms is a compile error because it cannot advance time.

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
