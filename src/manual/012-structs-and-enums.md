---
group: Language Syntax & Types
title: Structs & Enums
---

# Structs & Enums

Real programs rarely consist of bare integers. Veyll provides `struct` for named product types and `enum` for tagged sum types, giving you expressive domain modeling that remains completely deterministic.

## Defining `struct` Types

A `struct` groups named, typed fields together. Every field must be provided when constructing a struct literal—there are no uninitialized fields or `null` pointers.

```vyl
struct Transfer {
  from: String,
  amount: Int,
}

state Balance(t) : Int = 1000

constraint NonNeg {
  forall t: Balance(t) >= 0
}

branch apply_transfer(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  let tr = Transfer { from: "treasury", amount: 300 }
  apply_transfer(tr.amount)
}
```

Field values are accessed with dot notation (`tr.amount`, `tr.from`). Structs are immutable value types: passing a struct to a function copies its value cleanly without aliasing bugs.

## Defining `enum` Types

An `enum` defines a closed set of variants. Variants can be unit-like (`Hold`) or carry typed payloads (`Release(Int)`).

```vyl
enum EscrowMode {
  Hold,
  Release(Int),
}
```

Because an `enum` is closed, the compiler knows every possible variant at compile time and enforces exhaustive handling in `match` expressions.

## Composing Structs & Enums Together

Combining `struct` and `enum` lets you model clean protocol messages and dispatch rules before touching temporal `state`:

```vyl
struct Order {
  actor: String,
  base_amount: Int,
}

enum Action {
  Hold,
  Settle(Int),
}

state Vault(t) : Int = 1000

constraint NonNeg {
  forall t: Vault(t) >= 0
}

branch execute(amt: Int) {
  commit ~> Vault(t + 1) = Vault(t) - amt
  revert ~> Vault(t + 1) = Vault(t)
}

fn compute_debit(act: Action, ord: Order) : Int {
  return match act {
    Action::Hold => 0,
    Action::Settle(bonus) => ord.base_amount + bonus,
  }
}

fn main() {
  let ord = Order { actor: "alice", base_amount: 250 }
  execute(compute_debit(Action::Settle(50), ord))
}
```

## Edge Cases

- **No recursive structs/enums without bounds**: Because Veyll guarantees finite memory and bounded solver horizons, types must have a statically known layout.
- **Exact variant paths**: Always qualify enum variants with their type name (`EscrowMode::Hold`, `Action::Settle(50)`).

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
