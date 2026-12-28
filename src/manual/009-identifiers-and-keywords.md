---
group: Language Syntax & Types
title: Identifiers & Keywords
---

# Identifiers & Keywords

Names in Veyll are clean, predictable, and case-sensitive. The lexer distinguishes between user-defined **identifiers** and the **reserved keywords** that structure temporal declarations, types, and control flow.

## Identifier Rules

An identifier must begin with an ASCII letter (`A–Z`, `a–z`) or an underscore (`_`), followed by zero or more ASCII letters, digits (`0–9`), or underscores:

```ebnf
Ident ::= [A-Za-z_][A-Za-z0-9_]*
```

Restricting identifiers to ASCII ensures that visually similar Unicode characters (homoglyphs) can never masquerade as another variable or function in security-sensitive code.

## Naming Conventions (`veyl fmt`)

While the compiler accepts any valid identifier, the standard Veyll style follows four clear conventions:

| Construct | Convention | Example |
|---|---|---|
| `state`, `constraint`, `invariant`, `struct`, `enum` | `PascalCase` | `EscrowBalance`, `NonNeg`, `Transfer` |
| `branch`, `transition`, `fn`, `let`, `test`, branch arms | `snake_case` | `settle_fee`, `commit`, `safe_pay` |
| Tick index parameter | Single lowercase `t` | `Balance(t)`, `forall t:` |
| Type parameters (generics) | Single uppercase letter | `T`, `U` |

```vyl
struct VaultEntry {
  owner_id: String,
  amount: Int,
}

state VaultBalance(t) : Int = 5000

constraint VaultNonNeg {
  forall t: VaultBalance(t) >= 0
}

branch withdraw_funds(amount: Int) {
  commit ~> VaultBalance(t + 1) = VaultBalance(t) - amount
  revert ~> VaultBalance(t + 1) = VaultBalance(t)
}

fn main() {
  withdraw_funds(500)
}
```

## Reserved Keywords

The following keywords are reserved by the language and cannot be used as variable, state, or function names:

| Category | Keywords |
|---|---|
| Temporal & State | `state`, `constraint`, `invariant`, `branch`, `transition`, `forall`, `exists` |
| Functions & Flow | `fn`, `return`, `let`, `if`, `else`, `for`, `in`, `match` |
| Data & Modules | `struct`, `enum`, `use`, `trait`, `impl` |
| Testing & Literals | `test`, `assert`, `true`, `false` |

## Edge Cases & Shadowing

- **Local shadowing**: Inside a function, a `let` binding may shadow an earlier `let` binding in an inner block, but it cannot shadow a top-level `state` name. Giving a local variable the same name as a `state` produces a clear compiler diagnostic so you never confuse a local scalar with a temporal trajectory.
- **Arm labels**: Branch arm names (`commit`, `revert`, `accept`, `reject`) are scoped to their enclosing `branch` block, so multiple branches in the same file can freely reuse `commit` and `revert` without colliding.

```vyl
state Balance(t) : Int = 1000

branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}

branch deposit(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) + amt
  revert ~> Balance(t + 1) = Balance(t)
}

fn main() {
  settle(200)
  deposit(100)
}
```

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
