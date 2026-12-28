---
title: Inventory Lock
group: Real-World Models
cmd: veyl check
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.
summary: Reserve warehouse stock without overselling.
---

# Inventory Lock

Reserve warehouse stock without overselling. This lesson belongs to the **Real-World Models** track and builds intuition for how Veyll models time and constraints before you move on to larger multi-module systems.

## Everyday Intuition

In conventional software, a variable silently forgets what it used to hold the moment you overwrite it. If a bug happens three steps later, you are left guessing how the program got into trouble. Veyll reverses that habit: every value lives on an explicit timeline `t`, and every rule you declare acts like an automatic guardrail watching every possible future step. Instead of hoping an invalid state never occurs in production, you let the compiler inspect every branch ahead of time and prune the bad ones before anything is committed.

## Starter Code

```vyl
state Stock(t) : Int = 12
state Reserved(t) : Int = 0
constraint NonNegStock { forall t: Stock(t) >= 0 }
invariant TotalUnits { forall t: Stock(t) + Reserved(t) == 12 }
branch hold(qty: Int) {
  reserve ~> { Stock(t + 1) = Stock(t) - qty; Reserved(t + 1) = Reserved(t) + qty }
  decline ~> { Stock(t + 1) = Stock(t); Reserved(t + 1) = Reserved(t) }
}
fn main() { hold(4) }
```

## Line-by-Line Walkthrough

- **Time-indexed states** (`Stock(t) : Int`, `Reserved(t) : Int`): Declare the values tracked at each logical tick `t`. Frame `t = 0` holds the initial values before any transition runs.
- **Standing rules** (`NonNegStock`, `TotalUnits`): Checked across every reachable tick. Any branch that breaks a rule is stamped `✕ PRUNED` immediately.
- **Reversible branch** (`hold`): Uses `~>` arms to compute frame `t + 1` from frame `t`. Every right-hand expression reads the clean pre-step snapshot.
- **Entry point** (`fn main()`): Executes the starting scenario from frame `t = 0` so the solver can explore every resulting trajectory.

## Predict Before You Run

Before pressing **Run**, trace the starting values at `t = 0` in your head:

1. Which expressions execute first inside `main()` or `test`, and what values do they produce at `t = 1`?
2. Do all active arms satisfy every standing `constraint` or `invariant`, or will the solver prune a candidate timeline?
3. Notice that the runner executes `veyl check` to verify this lesson.

## Break-It & Fix-It Challenge

Once you see the initial `● VERIFIED` or `✕ PRUNED` output in the terminal, try a small experiment right in the editor:

- **Break it**: Adjust a numeric literal, transition delta, or bound so an arm crosses a constraint boundary, then click **Run** to inspect the exact `✕ PRUNED` tick and counterexample value.
- **Fix it**: Restore safety either by tightening the transition logic or by adding a safe fallback arm. **Hint**: Adjust one transition or constraint value and run `veyl check` to observe the updated solver trace.

## What the Compiler Checks

When you run `veyl check`, `veyl` parses the file, lowers it to deterministic HIR and MIR, and evaluates every reachable trajectory in canonical order. Surviving paths receive a `● VERIFIED` status and a reproducible BLAKE3 fingerprint, while any violated rule prints the earliest failing tick so you can fix the root cause in seconds.
