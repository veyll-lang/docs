---
group: Foundations
title: Welcome to Veyll
---

# Welcome to Veyll

Most programming languages treat time as an afterthought. A variable holds one value right now, and when the next line of code runs, the previous value is overwritten. If a calculation breaks three steps later—an account balance dips below zero, a state machine skips a phase, or two concurrent transfers collide—you only discover the mistake after bad state has already been written.

Veyll takes a calmer, more deliberate approach. You describe how values change across discrete logical steps called **ticks** (`t`). You write down the rules that must never break, and the Veyll compiler tests every reachable future *before* anything is committed.

## Four Ideas at the Heart of Veyll

1. **Time is explicit**: A variable like `Balance(t)` is a timeline, not a single memory cell. Frame `t = 0` is the origin, `t = 1` is the state after one transition, and `t - 1` lets you read the prior frame directly.
2. **Rules run before commit**: Standing `constraint` and `invariant` blocks slice across every tick. Any branch that violates a rule is pruned immediately (`✕ PRUNED`) with the exact tick and value that broke it.
3. **Every transition is reversible**: The `~>` arrow records compact state deltas. In `veyl trace` or VS Code, you can step backward from `t + 1` to `t` without restarting your program.
4. **Bit-identical determinism**: Every map and set inside the compiler and runtime is strictly ordered. The same `.vyl` file produces the exact same BLAKE3 fingerprint on Linux, macOS, and Windows.

## Where Veyll Shines

Veyll is built for systems where silent corruption is unacceptable: financial ledgers, escrow workflows, consensus protocols, rate limiters, and deterministic simulations.

```vyl
state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch settle(amount: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amount
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(400)
}
```

## How to Read This Manual

If you are new to Veyll, read **Foundations** (`Pages 001–007`) and try the interactive lessons in **Act IX**. When you are ready for exact grammar rules, CLI flags, or cryptographic package layouts, jump directly to **Language Syntax & Types**, **CLI & Compiler**, or **Formal Spec**.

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
