---
title: SMT-LIB2 Export
group: Testing & SMT
cmd: veylc emit-smt2
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veylc emit-smt2` to watch how the solver reacts.
summary: Generate an SMT-LIB2 verification script with veylc emit-smt2.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

For formal verification and external theorem provers (such as Z3 or cvc5), `veylc emit-smt2` translates your `state`, `constraint`, and `branch` logic into standard SMT-LIB2 assertions.

Run `veylc emit-smt2` in `veyl-sh` to inspect the generated `(declare-fun ...)`, `(assert ...)`, and `(check-sat)` script.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veylc emit-smt2`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
  revert ~> Balance(t + 1) = Balance(t)
}
fn main() {
  settle(400)
}
```
