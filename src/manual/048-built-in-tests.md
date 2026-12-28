---
group: Testing & Verification
title: Built-In test & assert
---

# Built-In `test` & `assert` Blocks

Veyll treats testing as a first-class language feature. You can place `test` blocks directly inside any `.vyl` file or in dedicated `.vyltest` files and run them with `veyl test`.

## Writing a `test` Block

Inside a `test` block, you call `branch` or `transition` steps just like in `main()`, then use `assert` to verify exact state values at specific ticks:

```vyl
state EscrowBalance(t) : Int = 1000

invariant NonNegativeEscrow {
  forall t in 0..10: EscrowBalance(t) >= 0
}

branch release(amount: Int) {
  commit ~> EscrowBalance(t + 1) = EscrowBalance(t) - amount
  revert ~> EscrowBalance(t + 1) = EscrowBalance(t)
}

test escrow_safe_release {
  release(400)
  release(400)
  assert EscrowBalance(2) >= 0
}

test escrow_overdraw_pruned {
  release(600)
  release(600)
  assert EscrowBalance(2) == 0 || EscrowBalance(2) == 400 || EscrowBalance(2) == 1000
}
```

## How `assert` Evaluates Across Branches

When a `test` block calls `release(600)` twice, `NonNegativeEscrow` prunes the double-commit path (`-200`). The `assert` statement then checks **every surviving verified timeline** at tick `2`:
- `commit(600) → revert(600)` has `EscrowBalance(2) == 400` (passes)
- `revert(600) → commit(600)` has `EscrowBalance(2) == 400` (passes)
- `revert(600) → revert(600)` has `EscrowBalance(2) == 1000` (passes)

If *any* surviving timeline fails the `assert`, the test fails and prints the exact counterexample timeline.

## Running Tests

```bash
veyl test src/main.vyl
veyl test tests/
```

## Verification Strategy & Deterministic Coverage

Veyll tests do not sample random seeds and hope edge cases surface. Because the runtime explores branches in canonical order using ordered maps (`BTreeMap` and `BTreeSet`), a `test` block either proves that every reachable path satisfies your assertions or prints the exact failing tick `t` and variable assignment.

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

Because Veyll treats every `constraint` as an active contract across time rather than a passive comment, teams get immediate feedback right inside the editor and CI.
