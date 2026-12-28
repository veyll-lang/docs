---
group: Foundations
title: Your First Safe Ledger
---

# Your First Safe Ledger

The quickest way to feel how Veyll works is to write a small ledger that prevents overdraws. We will start with a balance of `1000`, add a rule that forbids negative balances, and test two withdrawals.

## Step 1: Write `src/main.vyl`

Open `src/main.vyl` and enter the following program:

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
  settle(900)
}
```

Here is what each block does:
- `state Balance(t) : Int = 1000` sets the starting balance at `t = 0`.
- `constraint NonNeg` states that `Balance(t)` can never drop below `0` at any tick.
- `branch settle(amount)` offers two reversible paths: `commit` subtracts `amount`, while `revert` leaves `Balance` unchanged.
- `fn main()` calls `settle(400)` at `t = 1` and `settle(900)` at `t = 2`.

## Step 2: Check All Timelines

Run `veyl check src/main.vyl`:

```bash
veyl check src/main.vyl
```

Because `settle` has 2 arms and is called twice, there are `2 × 2 = 4` candidate paths:
1. `commit(400) → commit(900)` reaches `-300` at `t = 2`. It violates `NonNeg` and is stamped `✕ PRUNED`.
2. `commit(400) → revert(900)` ends at `600` (`● VERIFIED`).
3. `revert(400) → commit(900)` ends at `100` (`● VERIFIED`).
4. `revert(400) → revert(900)` ends at `1000` (`● VERIFIED`).

## Step 3: Inspect the Trace Graph

Run `veyl trace src/main.vyl` to print the step-by-step ASCII timeline graph and see the `NonNeg` constraint plane directly in your terminal:

```bash
veyl trace src/main.vyl
veyl run src/main.vyl
```

You now have a working, verified temporal program—with zero manual `if` guards.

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
