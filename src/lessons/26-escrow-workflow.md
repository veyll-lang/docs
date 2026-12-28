---
title: Full Escrow Flow
group: Branching & Replay
cmd: veyl trace
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.
summary: Combine structs, enums, invariants, and loops in one workflow.
---

# Full Escrow Flow

Combine structs, enums, invariants, and loops in one workflow. This lesson belongs to the **Branching & Replay** track and builds intuition for how Veyll models time and constraints before you move on to larger multi-module systems.

## Everyday Intuition

In conventional software, a variable silently forgets what it used to hold the moment you overwrite it. If a bug happens three steps later, you are left guessing how the program got into trouble. Veyll reverses that habit: every value lives on an explicit timeline `t`, and every rule you declare acts like an automatic guardrail watching every possible future step. Instead of hoping an invalid state never occurs in production, you let the compiler inspect every branch ahead of time and prune the bad ones before anything is committed.

## Starter Code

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

## Line-by-Line Walkthrough

- **Time-indexed state** (`EscrowBalance(t) : Int`): Declares the values tracked at each logical tick `t`. Frame `t = 0` holds the initial values before any transition runs.
- **Standing rule** (`NonNegativeEscrow`): Checked across every reachable tick. Any branch that breaks a rule is stamped `✕ PRUNED` immediately.
- **Reversible branch** (`release`): Uses `~>` arms to compute frame `t + 1` from frame `t`. Every right-hand expression reads the clean pre-step snapshot.
- **Pure helper function** (`resolve`): A deterministic helper with zero side effects—ideal for computing derived values or checks cleanly.
- **Entry point** (`fn main()`): Executes the starting scenario from frame `t = 0` so the solver can explore every resulting trajectory.

## Predict Before You Run

Before pressing **Run**, trace the starting values at `t = 0` in your head:

1. Which expressions execute first inside `main()` or `test`, and what values do they produce at `t = 1`?
2. Do all active arms satisfy every standing `constraint` or `invariant`, or will the solver prune a candidate timeline?
3. Notice that the runner executes `veyl trace` to verify this lesson.

## Break-It & Fix-It Challenge

Once you see the initial `● VERIFIED` or `✕ PRUNED` output in the terminal, try a small experiment right in the editor:

- **Break it**: Adjust a numeric literal, transition delta, or bound so an arm crosses a constraint boundary, then click **Run** to inspect the exact `✕ PRUNED` tick and counterexample value.
- **Fix it**: Restore safety either by tightening the transition logic or by adding a safe fallback arm. **Hint**: Try editing a numeric literal in the starter code and re-run `veyl trace` to watch how the solver reacts.

## What the Compiler Checks

When you run `veyl trace`, `veyl` parses the file, lowers it to deterministic HIR and MIR, and evaluates every reachable trajectory in canonical order. Surviving paths receive a `● VERIFIED` status and a reproducible BLAKE3 fingerprint, while any violated rule prints the earliest failing tick so you can fix the root cause in seconds.
