---
group: Language Syntax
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
