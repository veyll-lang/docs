---
title: Boolean Guard
group: Constraints
cmd: veyl check
level: Beginner
duration: 4 min
hint: Try editing a numeric literal in the starter code and re-run `veyl check` to watch how the solver reacts.
summary: Use Bool state to track lock transitions alongside numeric balances.
---

### Everyday Intuition

A standing constraint works like a guardrail on a mountain road—it stops invalid moves before they happen.

### Walkthrough

Temporal states are not restricted to numbers. You can declare `Bool` states like `Locked(t)` to track protocol flags, circuit breakers, or permissions alongside numeric balances.

Here `seal` transitions `Locked` from `false` to `true` while `Vault` remains untouched and carried forward cleanly into `t + 1`.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veyl check`, and inspect the diagnostic output and timeline hash.

```vyl
state Locked(t) : Bool = false
state Vault(t) : Int = 100
constraint SafeVault { forall t: Vault(t) >= 0 }
branch lock_it {
  seal ~> Locked(t + 1) = true
}
fn main() {
  lock_it()
}
```
