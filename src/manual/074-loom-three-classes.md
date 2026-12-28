---
group: Veyll Loom
title: Loom: Knot, Strand & Weave
---

# Veyll Loom: Three Package Types

Veyll Loom is the content-addressed package registry for `.vyl` modules. Rather than mixing tiny helper rules and full domain libraries into one flat bucket, Loom organizes every package into exactly **three classes**:

| Class | Role | Examples |
|---|---|---|
| **Knot** | Standalone rules and invariants with zero mutable state | `@veyll/non-neg`, `@veyll/conservation` |
| **Strand** | Time-aware data structures and reversible branching primitives | `@core/temporal-map`, `@veyll/quorum` |
| **Weave** | Complete, verified domain libraries and math kernels | `@veyll/ledger`, `@veyll/temporal-math` |

## Choosing the Right Class

- Author a **Knot** when you want to share reusable `invariant` contracts across projects.
- Author a **Strand** when you are building a general-purpose temporal collection or protocol primitive.
- Author a **Weave** when you are shipping a complete domain module with `state`, `invariant`, and `branch` logic.

```bash
loom init --class weave
loom add @veyll/ledger@1.4.2
```

- **Loom Registry**: [veyll-lang.github.io/loom](https://veyll-lang.github.io/loom/)
- **Loom Source**: [github.com/veyll-lang/loom](https://github.com/veyll-lang/loom)

## Mental Model: Verified Packaging Without Ambient Authority

Veyll Loom organizes every reusable package into three classes: **Knot** (pure constraint and invariant packs), **Strand** (temporal data structures and branching primitives), and **Weave** (verified domain modules and kernels). Dependencies compose cleanly under this model without hidden global side effects.

```toml
[package]
name = "@veyll/example"
version = "1.0.0"
class = "Weave"

[constraints]
requires = ["@veyll/non-neg@^1.0.0"]
```

Every published archive is normalized (`mtime = 0`, LF line endings, sorted entries) and anchored in `loom-tlog` with a BLAKE3 Merkle receipt.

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

Pairing a code review with a `.vyltrace` recording lets reviewers scrub forward and backward through every affected tick before merging.
