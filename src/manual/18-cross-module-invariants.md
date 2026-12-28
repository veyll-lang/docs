---
group: Constraints & Solver
title: Cross-Module Invariants
---

# Cross-Module Invariants (`invariant`)

While `constraint` enforces rules inside a single module, `invariant` declares a **public contract** that travels with your module when other projects import it through Veyll Loom.

## Why Separate `constraint` and `invariant`?

When you author a reusable Loom **Knot** (like `@veyll/non-neg`) or **Weave** (like `@veyll/ledger`), downstream callers need to know which guarantees are part of your public API and which checks are internal implementation details.

- **`constraint`**: Internal to the defining module.
- **`invariant`**: Exported contract verified both locally and whenever the module is composed with another Loom package.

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
  release(400)
  release(700)
}
```

## How `loom-resolver` Uses Invariants

When you run `loom add @veyll/ledger@1.4.2`, `loom-resolver` checks not only SemVer version ranges but also exported `invariant` compatibility. If two packages declare contradictory invariants on a shared state contract, `loom compat` catches the conflict before you ever deploy.

## Symbolic Verification (`veylc verify`)

In addition to bounded timeline exploration, `veylc verify` translates `invariant` blocks into SMT-LIB2 assertions so you can check whether a rule holds symbolically across all valid inputs—not just the concrete calls in `fn main()`.

```bash
veylc emit-smt2 src/main.vyl
veylc verify src/main.vyl
```

## Edge Cases

- **Naming collisions**: Exported `invariant` names should be descriptive (`NonNegativeEscrow` rather than `Rule1`) so they stay legible in multi-package `veyl trace` output and `META/proofs.json` receipts.
