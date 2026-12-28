---
title: Multi-Tick Assert
group: Testing & Verification
cmd: veyl test
level: Core
duration: 6 min
hint: Adjust one transition or constraint value and run `veyl test` to observe the updated solver trace.
summary: Assert relationships across t=0, t=1, and t=2.
---

# Multi-Tick Assert

Assert relationships across t=0, t=1, and t=2. This lesson belongs to the **Testing & Verification** track and builds intuition for how Veyll models time and constraints before you move on to larger multi-module systems.

## Everyday Intuition

In conventional software, a variable silently forgets what it used to hold the moment you overwrite it. If a bug happens three steps later, you are left guessing how the program got into trouble. Veyll reverses that habit: every value lives on an explicit timeline `t`, and every rule you declare acts like an automatic guardrail watching every possible future step. Instead of hoping an invalid state never occurs in production, you let the compiler inspect every branch ahead of time and prune the bad ones before anything is committed.

## Starter Code

```vyl
state Level(t) : Int = 10
constraint Rising { forall t: Level(t) >= 10 }
branch climb() {
  up ~> Level(t + 1) = Level(t) + 5
}
test "two climbs" {
  climb()
  climb()
  assert Level(2) == 20
}
fn main() { climb() }
```

## Line-by-Line Walkthrough

- **Time-indexed state** (`Level(t) : Int`): Declares the values tracked at each logical tick `t`. Frame `t = 0` holds the initial values before any transition runs.
- **Standing rule** (`Rising`): Checked across every reachable tick. Any branch that breaks a rule is stamped `✕ PRUNED` immediately.
- **Reversible branch** (`climb`): Uses `~>` arms to compute frame `t + 1` from frame `t`. Every right-hand expression reads the clean pre-step snapshot.
- **Entry point** (`fn main()`): Executes the starting scenario from frame `t = 0` so the solver can explore every resulting trajectory.
- **Built-in test** (`"two climbs"`): Exercises the model automatically and asserts expected invariants across surviving timelines.

## Predict Before You Run

Before pressing **Run**, trace the starting values at `t = 0` in your head:

1. Which expressions execute first inside `main()` or `test`, and what values do they produce at `t = 1`?
2. Do all active arms satisfy every standing `constraint` or `invariant`, or will the solver prune a candidate timeline?
3. Notice that the runner executes `veyl test` to verify this lesson.

## Break-It & Fix-It Challenge

Once you see the initial `● VERIFIED` or `✕ PRUNED` output in the terminal, try a small experiment right in the editor:

- **Break it**: Adjust a numeric literal, transition delta, or bound so an arm crosses a constraint boundary, then click **Run** to inspect the exact `✕ PRUNED` tick and counterexample value.
- **Fix it**: Restore safety either by tightening the transition logic or by adding a safe fallback arm. **Hint**: Adjust one transition or constraint value and run `veyl test` to observe the updated solver trace.

## What the Compiler Checks

When you run `veyl test`, `veyl` parses the file, lowers it to deterministic HIR and MIR, and evaluates every reachable trajectory in canonical order. Surviving paths receive a `● VERIFIED` status and a reproducible BLAKE3 fingerprint, while any violated rule prints the earliest failing tick so you can fix the root cause in seconds.
