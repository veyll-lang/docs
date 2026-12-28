---
group: Temporal State
title: Multi-State Atomic Updates
---

# Multi-State Atomic Updates

In real systems, a single logical step often touches more than one piece of state at the same time—for example, moving funds from `AccountA` to `AccountB`, or incrementing a `Term` while resetting `Votes`.

If those updates happened in separate ticks, there would be an intermediate frame where total funds were temporarily wrong, causing a conservation constraint to fail. Veyll solves this cleanly with **braced multi-state transitions**.

## Atomic `{ ... }` Transition Blocks

Wrap multiple `State(t + 1) = ...` assignments in braces after `~>`. Every assignment in the block reads from the *same* frame `t` and commits together into frame `t + 1`.

```vyl
state AccountA(t) : Int = 1000
state AccountB(t) : Int = 200

constraint Conserved {
  forall t: AccountA(t) + AccountB(t) == 1200
}

constraint BothNonNeg {
  forall t: AccountA(t) >= 0 && AccountB(t) >= 0
}

branch transfer(amount: Int) {
  commit ~> {
    AccountA(t + 1) = AccountA(t) - amount
    AccountB(t + 1) = AccountB(t) + amount
  }
  revert ~> {
    AccountA(t + 1) = AccountA(t)
    AccountB(t + 1) = AccountB(t)
  }
}

fn main() {
  transfer(400)
  transfer(700)
}
```

## Why Order Inside `{ ... }` Does Not Leak

Suppose you wrote:
```vyl
AccountA(t + 1) = AccountA(t) - amount
AccountB(t + 1) = AccountB(t) + amount
```
Even if a third line read `AccountA(t)`, it would still see `AccountA` at tick `t`, **not** the newly written `AccountA(t + 1)`. Because all right-hand expressions evaluate against frame `t`, the order of assignments inside `{ ... }` never introduces subtle ordering bugs.

## Edge Cases

- **Duplicate target in one arm**: Assigning to the same `State(t + 1)` twice inside one `{ ... }` block is rejected to prevent ambiguity.
- **Partial updates**: Any `state` not listed in the `{ ... }` block automatically carries its `t` value forward to `t + 1`.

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
