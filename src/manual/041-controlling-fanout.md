---
group: Branching & Replay
title: Controlling Branch Fan-Out
---

# Controlling Branch Fan-Out

Each `branch` call multiplies the number of candidate trajectories by the number of arms in that branch. Two 2-arm branches create `4` timelines; ten 2-arm branches create `1,024`; twenty create over a million. Keeping your temporal model crisp and bounded ensures `veyl check` finishes in milliseconds.

## Three Practical Techniques

1. **Prune early with tight `constraint` blocks**: The solver drops an invalid trajectory at the *first* tick that violates a rule, never expanding its children.
2. **Rely on state convergence (`▲ CONVERGED`)**: Commutative operations (such as `+100` followed by `-100`, or `revert` followed by `revert`) land on the same state hash and merge automatically.
3. **Separate deterministic steps into `transition`**: If a step only has one valid outcome, use `transition` (1 arm) instead of adding an unused `revert` arm.

```vyl
state Attempts(t) : Int = 0
state Step(t)     : Int = 0

constraint MaxRetries {
  forall t: Attempts(t) <= 3
}

transition advance_clock {
  tick ~> Step(t + 1) = Step(t) + 1
}

branch try_rpc {
  fail    ~> Attempts(t + 1) = Attempts(t) + 1
  succeed ~> Attempts(t + 1) = Attempts(t)
}

fn main() {
  advance_clock()
  try_rpc()
  try_rpc()
}
```

## Edge Cases

- **Deep loops with wide branches**: A `for i in 0..10` loop calling a 3-arm branch generates `3^10 = 59,049` candidates unless constrained early. Split long workflows into smaller verified phases or test concrete scenarios with `test` blocks.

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

Keeping declarations explicit ensures that every collaborator can trace how data flows from frame `t` to `t + 1` without hidden side effects.

Whenever you refactor a module, re-run `veyl check --timeline=all` so the solver confirms no previously valid branch became accidentally pruned.
