---
group: Constraints & Proofs
title: Standing Rules (constraint)
---

# Standing Rules (`constraint`)

A `constraint` is a standing rule that slices across every tick of your program. Instead of writing defensive `if` checks in every function and hoping you did not miss a corner case, you declare what must remain true—and `veyl-solver` automatically removes any timeline that breaks it.

## Basic Syntax

Every `constraint` has a `PascalCase` name and a body containing a quantifier (`forall t:` or `exists t:`) followed by a `Bool` expression:

```vyl
state Reserve(t) : Int = 5000
state Debt(t)    : Int = 1000

constraint Solvency {
  forall t: Reserve(t) - Debt(t) >= 1000
}

branch borrow(amount: Int) {
  take ~> Debt(t + 1) = Debt(t) + amount
  hold ~> Debt(t + 1) = Debt(t)
}

fn main() {
  borrow(2500)
  borrow(1500)
}
```

At `t = 0`, `Reserve - Debt = 4000 >= 1000` (valid). Taking `2500` brings `Debt` to `3500` (margin `1500`, still valid). Taking another `1500` brings `Debt` to `5000` (margin `0`, violates `Solvency`), so that path is stamped `✕ PRUNED`.

## Combining Multiple Constraints

A module may declare as many `constraint` blocks as you want. All of them must hold simultaneously—think of them as an implicit logical AND across the timeline:

```vyl
state Temp(t) : Int = 22

constraint AboveFreezing {
  forall t: Temp(t) >= 0
}

constraint BelowBoiling {
  forall t: Temp(t) <= 100
}

branch adjust(delta: Int) {
  warm ~> Temp(t + 1) = Temp(t) + delta
  cool ~> Temp(t + 1) = Temp(t) - delta
}

fn main() {
  adjust(50)
  adjust(40)
}
```

Splitting rules into small, well-named `constraint` blocks (`AboveFreezing`, `BelowBoiling`) produces much clearer `veyl check` and `veyl trace` diagnostics than one giant compound boolean expression.

## Edge Cases

- **Violation at `t = 0`**: If your initial `state` value violates a `constraint`, every timeline is pruned at `t = 0` and `veyl check` reports an immediate origin violation.
- **No side effects**: Constraint expressions must be pure boolean predicates; they cannot call `branch` or assign state.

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
