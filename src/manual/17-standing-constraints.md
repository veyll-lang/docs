---
group: Constraints & Solver
title: Standing Rules (constraint)
---

# Standing Rules (`constraint`)

A `constraint` is a standing rule that slices across every tick of your program. Instead of writing defensive `if` checks in every function and hoping you did not miss a corner case, you declare what must remain true—and `veyl-solver` automatically removes any timeline that breaks it.

## Basic Syntax

Every `constraint` has a `PascalCase` name and a body containing a quantifier (`forall t:` or `exists t:`) followed by a `Bool` expression:

```vyl
state Reserve(t) : Int = 5000
state Debt(t)    : Int = 1000

constraint Solvency {
  forall t: Reserve(t) - Debt(t) >= 1000
}

branch borrow(amount: Int) {
  take ~> Debt(t + 1) = Debt(t) + amount
  hold ~> Debt(t + 1) = Debt(t)
}

fn main() {
  borrow(2500)
  borrow(1500)
}
```

At `t = 0`, `Reserve - Debt = 4000 >= 1000` (valid). Taking `2500` brings `Debt` to `3500` (margin `1500`, still valid). Taking another `1500` brings `Debt` to `5000` (margin `0`, violates `Solvency`), so that path is stamped `✕ PRUNED`.

## Combining Multiple Constraints

A module may declare as many `constraint` blocks as you want. All of them must hold simultaneously—think of them as an implicit logical AND across the timeline:

```vyl
state Temp(t) : Int = 22

constraint AboveFreezing {
  forall t: Temp(t) >= 0
}

constraint BelowBoiling {
  forall t: Temp(t) <= 100
}

branch adjust(delta: Int) {
  warm ~> Temp(t + 1) = Temp(t) + delta
  cool ~> Temp(t + 1) = Temp(t) - delta
}

fn main() {
  adjust(50)
  adjust(40)
}
```

Splitting rules into small, well-named `constraint` blocks (`AboveFreezing`, `BelowBoiling`) produces much clearer `veyl check` and `veyl trace` diagnostics than one giant compound boolean expression.

## Edge Cases

- **Violation at `t = 0`**: If your initial `state` value violates a `constraint`, every timeline is pruned at `t = 0` and `veyl check` reports an immediate origin violation.
- **No side effects**: Constraint expressions must be pure boolean predicates; they cannot call `branch` or assign state.
