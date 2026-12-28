---
group: Language Syntax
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
