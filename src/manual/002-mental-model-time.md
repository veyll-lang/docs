---
group: Foundations
title: Time as a Dimension
---

# Time as a Dimension

To understand Veyll quickly, compare how a conventional program and a Veyll program handle a simple bank withdrawal.

In a conventional language, you write `balance -= amount` and wrap it in an `if balance < 0` check. That works for one function, but as soon as you have ten functions, retries, and rollbacks, you are responsible for remembering every edge case in every code path. If you miss one, the bug ships to production.

In Veyll, you separate **what can happen** from **what is allowed to happen**.

## Thinking in Timelines

A Veyll program defines:

- **Origins (`state`)**: Starting values at tick `t = 0`.
- **Transitions (`branch`)**: Candidate steps that advance state from `t` to `t + 1`.
- **Standing Rules (`constraint`)**: Conditions that must hold across every tick `t`.

Instead of running one path blindly, `veyl check` explores all candidate futures side by side. Paths that stay inside your rules are kept (`● VERIFIED`). Paths that cross a rule boundary are removed before execution (`✕ PRUNED`). Paths that arrive at the same state merge cleanly (`▲ CONVERGED`).

## Side-by-Side Comparison

| Dimension | Conventional Imperative Code | Veyll Temporal Constraint Code |
|---|---|---|
| State updates | Overwrites memory in place | Appends frame `t + 1` from `t` |
| Safety checks | Scattered `if` guards at runtime | Single `constraint` checked across all ticks |
| Branching | Executes one path per run | Evaluates all candidate arms together |
| Rollbacks | Manual undo logic | Built-in `revert` arms and `~>` deltas |
| Debugging | Print logs and reproduction guesswork | Deterministic `.vyltrace` step-back |

## Why Reversibility Matters

Because every `~>` transition records the exact difference between frame `t` and frame `t + 1`, debugging is no longer a one-way street. When a branch is pruned at `t = 03`, you can rewind to `t = 02` and inspect the exact state that led to the violation—without adding a single log statement.

```vyl
state Fuel(t) : Int = 100

constraint NonNeg {
  forall t: Fuel(t) >= 0
}

branch burn(units: Int) {
  thrust ~> Fuel(t + 1) = Fuel(t) - units
  coast  ~> Fuel(t + 1) = Fuel(t)
}

fn main() {
  burn(60)
  burn(60)
}
```

In this snippet, firing `thrust` twice (`100 -> 40 -> -20`) is pruned automatically at `t = 02`, leaving only the safe trajectories (`100 -> 40 -> 40`, `100 -> 100 -> 40`, and `100 -> 100 -> 100`).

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
