---
title: Inspecting HIR
group: Testing & SMT
cmd: veylc emit-ir
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veylc emit-ir` to watch how the solver reacts.
summary: Emit the lowered HIR JSON using veylc emit-ir.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Before solving constraints, `veylc` lowers your `.vyl` source into High-level Intermediate Representation (HIR). `veylc emit-ir` prints this deterministic JSON structure directly to stdout.

Notice how every symbol, state, and branch arm is ordered canonically so the HIR JSON is identical across platforms.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veylc emit-ir`, and inspect the diagnostic output and timeline hash.

```vyl
state Balance(t) : Int = 1000
constraint NonNeg { forall t: Balance(t) >= 0 }
branch settle(amt: Int) {
  commit ~> Balance(t + 1) = Balance(t) - amt
}
fn main() {
  settle(250)
}
```
