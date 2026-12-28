---
title: Inspecting MIR
group: Testing & SMT
cmd: veylc emit-mir
level: Core
duration: 5 min
hint: Try editing a numeric literal in the starter code and re-run `veylc emit-mir` to watch how the solver reacts.
summary: Inspect the mid-level IR produced by veylc emit-mir.
---

### Everyday Intuition

Every tick `t` records a clean, verifiable snapshot.

### Walkthrough

Mid-level IR (MIR) sits between HIR and the temporal solver/codegen backends (`wasm32`, `c99`, `.vylc`). Run `veylc emit-mir` in `veyl-sh` to inspect the lowered basic blocks and transition edges.

### Predict Before You Run

Before pressing **Run**, trace tick `t = 0` and `t = 1` in your head: does every branch stay inside the declared constraints, or will the solver prune a path?

### Try Breaking It

Change one threshold or transition value in the editor, run `veylc emit-mir`, and inspect the diagnostic output and timeline hash.

```vyl
state Count(t) : Int = 0
branch step(n: Int) {
  inc ~> Count(t + 1) = Count(t) + n
}
fn main() {
  step(5)
}
```
