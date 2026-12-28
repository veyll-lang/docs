---
group: Language Syntax & Types
title: Pattern Matching & Control Flow
---

# Pattern Matching & Control Flow

Control flow in Veyll is designed for clarity and static termination. Inside `fn` helpers and `fn main()`, you have exhaustive `match` expressions, `if / else` statements, and bounded `for` loops.

## Exhaustive `match`

`match` inspects an `enum` (or scalar) and branches on its variants. Every possible variant must be covered; omitting a variant is a compile-time error.

```vyl
enum EscrowMode {
  Hold,
  Release(Int),
}

fn resolve_amount(mode: EscrowMode, base: Int) : Int {
  return match mode {
    EscrowMode::Hold => 0,
    EscrowMode::Release(bonus) => base + bonus,
  }
}

state Balance(t) : Int = 1000

branch release(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
}

fn main() {
  release(resolve_amount(EscrowMode::Release(100), 300))
}
```

## `if` and `else`

Conditions in `if` must evaluate strictly to `Bool`. Both branches of an `if / else` statement are enclosed in `{ ... }`.

```vyl
fn clamp_nonneg(x: Int) : Int {
  if x < 0 {
    return 0
  }
  return x
}

state Counter(t) : Int = 0
fn main() {
  let safe = clamp_nonneg(-25)
}
```

## Bounded `for` Loops

To guarantee that every timeline finishes in finite time, Veyll uses bounded range loops (`for i in start..end`), where `start..end` is half-open (`start <= i < end`). Unbounded `while` or `loop` constructs are intentionally omitted.

```vyl
state EscrowBalance(t) : Int = 1000

invariant NonNegativeEscrow {
  forall t in 0..10: EscrowBalance(t) >= 0
}

branch release(amount: Int) {
  commit ~> EscrowBalance(t + 1) = EscrowBalance(t) - amount
  revert ~> EscrowBalance(t + 1) = EscrowBalance(t)
}

fn main() {
  for i in 0..3 {
    release(400)
  }
}
```

## Edge Cases

- **Empty range (`for i in 3..3`)**: Executes zero iterations cleanly without error.
- **Branch fan-out inside loops**: Each `branch` call inside a `for` loop multiplies candidate timelines by the number of arms in that branch. Keep loop bounds tight and let `constraint` blocks prune invalid paths at each step.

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
