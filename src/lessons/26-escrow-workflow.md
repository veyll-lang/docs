---
title: Full Escrow Flow
group: Branching & Replay
cmd: veyl trace
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Combine structs, enums, invariants, and loops in one workflow.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

This lesson brings together Veyll's core building blocks in a realistic escrow release: a `Transfer` struct, an `EscrowMode` enum, exhaustive `match` inside `resolve()`, a bounded `invariant`, and a `for i in 0..3` loop.

Run `veyl trace` to see how the solver prunes the `3 × 400 = 1200` overdraw path at `t = 03` while keeping all valid release combinations.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl trace`, and inspect the diagnostic output and timeline hash.

```vyl
struct Transfer { from: String, amount: Int }
enum EscrowMode { Hold, Release(Int) }
state EscrowBalance(t) : Int = 1000
invariant NonNegativeEscrow { forall t in 0..10: EscrowBalance(t) >= 0 }
branch release(amount: Int) {
  commit ~> EscrowBalance(t + 1) = EscrowBalance(t) - amount
  revert ~> EscrowBalance(t + 1) = EscrowBalance(t)
}
fn resolve(mode: EscrowMode, tr: Transfer) : Int {
  return match mode { EscrowMode::Hold => 0, EscrowMode::Release(b) => tr.amount + b }
}
fn main() {
  let tr = Transfer { from: "treasury", amount: 300 }
  let amt = resolve(EscrowMode::Release(100), tr)
  for i in 0..3 { release(amt) }
}
```
