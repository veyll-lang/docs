---
group: Constraints & Proofs
title: Pruning & Convergence
---

# Pruning & Convergence

When you run `veyl check` or `veyl trace`, you will see three crisp visual markers in the output: `● VERIFIED`, `✕ PRUNED`, and `▲ CONVERGED`. Understanding how the solver produces these three states is the key to reading any Veyll trace at a glance.

## The Three Timeline Outcomes

| Marker | Meaning | Included in `veyl run`? |
|---|---|---|
| `● VERIFIED` | Satisfied every `constraint` and `invariant` across all ticks | Yes |
| `✕ PRUNED` | Violated a rule at a specific tick `t`; halted immediately | No |
| `▲ CONVERGED` | Reached the exact same state hash as an earlier verified timeline | Deduplicated |

## Tracing Pruning & Convergence Live

Consider the classic ledger with `settle`, `deposit`, and a second `settle`:

```vyl
state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

branch deposit(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) + amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
  deposit(400)
  settle(1200)
}
```

When `veyl check` evaluates the `2 × 2 × 2 = 8` paths:
1. Three paths drop below `0` at `t = 03` (`-200`, `-600`, `-200`) and are stamped `✕ PRUNED`.
2. Five paths stay non-negative (`● VERIFIED`).
3. Notice two of those valid paths:
   - `settle::commit (600) → deposit::commit (1000) → settle::revert (1000)`
   - `settle::revert (1000) → deposit::revert (1000) → settle::revert (1000)`
   Both arrive at `Balance = 1000` with the exact same state hash (`0xedc5..27e0`), so the solver marks the merge with **`▲ CONVERGED`**.

## Why Convergence Matters

Convergence is what keeps temporal verification fast. Even when a workflow has dozens of branching steps, paths that cancel out or settle to identical states merge on their BLAKE3 state hash—collapsing a huge tree into a compact, auditable DAG.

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
